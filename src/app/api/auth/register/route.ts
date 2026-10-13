import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { registerSchema, firstError } from "@/lib/validation";
import { signSession, cookieOptions, SESSION_COOKIE } from "@/lib/session";
import { clientIp } from "@/lib/rate-limit";
import { takeQuota, retryText } from "@/lib/throttle";
import { SECURITY as S } from "@/lib/security-config";
import { jsonError, readJson, safe } from "@/lib/api";
import { verificationEnabled } from "@/lib/email/config";
import { issueCode } from "@/lib/verification";
import { cookies } from "next/headers";
import { REF_COOKIE, referrerIdForCode } from "@/lib/referral";

export async function POST(req: Request) {
  return safe(async () => {
    const rl = await takeQuota(`register:ip:${clientIp(req.headers)}`, S.REGISTER_MAX_PER_IP_HOUR, 3_600_000);
    if (!rl.ok) return jsonError(`Trop d'inscriptions depuis cette connexion. Réessaie dans ${retryText(rl.retryAfterSec)}.`, 429);

    const raw = await readJson(req);
    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) return jsonError(firstError(parsed.error));
    const { name, email, password } = parsed.data;

    const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (exists) return jsonError("Un compte existe déjà avec cette adresse e-mail.", 409);

    // Le rôle n'est jamais accepté depuis le client : toujours USER.
    // Parrainage : code transmis dans le formulaire ou mémorisé par le lien /r/CODE (uniquement à la création du compte).
    const refCode = (raw as { ref?: unknown } | null)?.ref ?? (await cookies()).get(REF_COOKIE)?.value;
    const referredById = await referrerIdForCode(refCode);
    const user = await prisma.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12), role: "USER", referredById } });
    // Vérification d'e-mail : uniquement si activée ET qu'un envoi est possible (sinon inscription classique).
    const verify = verificationEnabled();
    let sent = false;
    if (verify) {
      await takeQuota(`resend:hour:${user.id}`, S.RESEND_MAX_PER_HOUR, 3_600_000);
      sent = (await issueCode(user)).sent;
    }
    const token = await signSession({ sub: user.id, role: "USER", verified: !verify, sv: user.sessionVersion });
    const res = NextResponse.json({ ok: true, verify, sent }, { status: 201 });
    res.cookies.set(SESSION_COOKIE, token, cookieOptions);
    res.cookies.set(REF_COOKIE, "", { ...cookieOptions, maxAge: 0 });
    return res;
  });
}
