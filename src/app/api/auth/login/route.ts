import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { loginSchema, firstError } from "@/lib/validation";
import { signSession, cookieOptions, SESSION_COOKIE } from "@/lib/session";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { jsonError, readJson, safe } from "@/lib/api";

// Hash factice pour un temps de réponse constant si l'e-mail n'existe pas.
const DUMMY_HASH = bcrypt.hashSync("cvafri-dummy-password", 12);

export async function POST(req: Request) {
  return safe(async () => {
    const ip = clientIp(req.headers);
    const body = await readJson(req);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return jsonError(firstError(parsed.error));
    const { email, password } = parsed.data;

    const rl = rateLimit(`login:${ip}:${email}`, 5, 15 * 60 * 1000);
    const rlIp = rateLimit(`login-ip:${ip}`, 30, 15 * 60 * 1000);
    if (!rl.ok || !rlIp.ok) {
      return jsonError(`Trop de tentatives. Réessaie dans ${Math.ceil(Math.max(rl.retryAfter, rlIp.retryAfter) / 60)} min.`, 429);
    }

    const user = await prisma.user.findUnique({ where: { email } });
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) return jsonError("E-mail ou mot de passe incorrect.", 401);

    const token = await signSession({ sub: user.id, role: user.role === "ADMIN" ? "ADMIN" : "USER" });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, token, cookieOptions);
    return res;
  });
}
