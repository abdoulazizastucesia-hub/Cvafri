import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { registerSchema, firstError } from "@/lib/validation";
import { signSession, cookieOptions, SESSION_COOKIE } from "@/lib/session";
import { clientIp } from "@/lib/rate-limit";
import { takeQuota, retryText } from "@/lib/throttle";
import { SECURITY as S } from "@/lib/security-config";
import { jsonError, readJson, safe } from "@/lib/api";

export async function POST(req: Request) {
  return safe(async () => {
    const rl = await takeQuota(`register:ip:${clientIp(req.headers)}`, S.REGISTER_MAX_PER_IP_HOUR, 3_600_000);
    if (!rl.ok) return jsonError(`Trop d'inscriptions depuis cette connexion. Réessaie dans ${retryText(rl.retryAfterSec)}.`, 429);

    const parsed = registerSchema.safeParse(await readJson(req));
    if (!parsed.success) return jsonError(firstError(parsed.error));
    const { name, email, password } = parsed.data;

    const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (exists) return jsonError("Un compte existe déjà avec cette adresse e-mail.", 409);

    // Le rôle n'est jamais accepté depuis le client : toujours USER.
    const user = await prisma.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12), role: "USER" } });
    const token = await signSession({ sub: user.id, role: "USER" });
    const res = NextResponse.json({ ok: true }, { status: 201 });
    res.cookies.set(SESSION_COOKIE, token, cookieOptions);
    return res;
  });
}
