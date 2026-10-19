import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, readJson, safe } from "@/lib/api";
import { clientIp } from "@/lib/rate-limit";
import { resetKeys, retryText, takeQuota } from "@/lib/throttle";
import { SECURITY as S } from "@/lib/security-config";
import { passwordResetEnabled } from "@/lib/email/config";
import { findValidReset } from "@/lib/password-reset";
import { registerSchema } from "@/lib/validation";
import { SESSION_COOKIE, cookieOptions } from "@/lib/session";

export const runtime = "nodejs";
const schema = z.object({ token: z.string().max(100), password: registerSchema.shape.password });
const INVALID = "Ce lien n'est plus valable (expiré ou déjà utilisé). Demande un nouveau lien.";

export async function POST(req: Request) {
  return safe(async () => {
    if (!passwordResetEnabled()) return jsonError("La réinitialisation par e-mail n'est pas encore disponible.", 503);
    const rl = await takeQuota(`reset-submit:ip:${clientIp(req.headers)}`, S.RESET_SUBMIT_MAX_PER_IP_HOUR, 3_600_000);
    if (!rl.ok) return jsonError(`Trop d'essais. Réessaie dans ${retryText(rl.retryAfterSec)}.`, 429);
    const parsed = schema.safeParse(await readJson(req));
    if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Données invalides.");
    const row = await findValidReset(parsed.data.token);
    if (!row) return NextResponse.json({ error: INVALID, invalid: true }, { status: 400 });
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    // Usage unique (condition usedAt null dans la mise à jour), nouveau mot de passe, révocation de TOUTES les sessions.
    const done = await prisma.$transaction(async (tx) => {
      const claim = await tx.passwordReset.updateMany({ where: { id: row.id, usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
      if (claim.count !== 1) return null;
      const u = await tx.user.update({
        where: { id: row.userId },
        data: { passwordHash, hasPassword: true, sessionVersion: { increment: 1 } },
        select: { email: true, emailVerifiedAt: true },
      });
      // Le lien reçu prouve la possession de l'adresse : l'e-mail devient vérifié.
      if (!u.emailVerifiedAt) await tx.user.update({ where: { id: row.userId }, data: { emailVerifiedAt: new Date() } });
      await tx.passwordReset.deleteMany({ where: { userId: row.userId, usedAt: null } });
      await tx.emailVerification.deleteMany({ where: { userId: row.userId } });
      return u;
    });
    if (!done) return NextResponse.json({ error: INVALID, invalid: true }, { status: 400 });
    await resetKeys([`login:email:${done.email}`]);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
    return res;
  });
}
