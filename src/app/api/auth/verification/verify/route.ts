import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { readJson } from "@/lib/api";
import { verificationRoute } from "@/lib/verification-route";
import { checkCode } from "@/lib/verification";
import { activeLock, lockedResponse, recordFailure, resetKeys } from "@/lib/throttle";
import { SECURITY as S } from "@/lib/security-config";
import { SESSION_COOKIE, cookieOptions, signSession } from "@/lib/session";

const schema = z.object({ code: z.string().regex(new RegExp(`^\\d{${S.OTP_LENGTH}}$`), `Le code contient ${S.OTP_LENGTH} chiffres.`) });

/** Échec de code : verrou progressif puis message « Code incorrect » (identique pour une inscription fantôme). */
async function wrongCode(kUser: string, kIp: string) {
  const [u, i] = await Promise.all([
    recordFailure(kUser, S.OTP_MAX_FAILURES, S.OTP_FAILURE_WINDOW_MS, S.OTP_LOCK_MS),
    recordFailure(kIp, S.OTP_MAX_FAILURES_PER_IP, S.OTP_FAILURE_WINDOW_MS, S.OTP_LOCK_MS),
  ]);
  if (u.lock.locked || i.lock.locked) return lockedResponse(Math.max(u.lock.retryAfterSec, i.lock.retryAfterSec), "la saisie du code est bloquée");
  const left = Math.min(S.OTP_MAX_FAILURES - u.count, S.OTP_MAX_FAILURES_PER_IP - i.count);
  return NextResponse.json({ error: `Code incorrect. Encore ${left} essai${left > 1 ? "s" : ""}.`, attemptsLeft: left }, { status: 400 });
}

export const POST = verificationRoute(async (user, req, ip) => {
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Code invalide." }, { status: 400 });
  const kUser = `otp:user:${user.id}`;
  const kIp = `otp:ip:${ip}`;
  const lock = await activeLock([kUser, kIp]);
  if (lock.locked) return lockedResponse(lock.retryAfterSec, "la saisie du code est bloquée");

  const r = await checkCode(user.id, parsed.data.code);
  if (r === "ok") {
    const [updated] = await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { emailVerifiedAt: new Date() }, select: { sessionVersion: true } }),
      prisma.emailVerification.deleteMany({ where: { userId: user.id } }),
    ]);
    await resetKeys([kUser, kIp]);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, await signSession({ sub: user.id, role: user.role, verified: true, sv: updated.sessionVersion }), cookieOptions);
    return res;
  }
  if (r === "expired") return NextResponse.json({ error: "Ce code a expiré. Demande un nouveau code.", expired: true }, { status: 400 });
  if (r === "missing") return NextResponse.json({ error: "Aucun code en cours. Demande un nouveau code.", expired: true }, { status: 400 });
  return wrongCode(kUser, kIp);
}, async (p, req, ip) => {
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Code invalide." }, { status: 400 });
  const kUser = `otp:pending:${p.email}`;
  const kIp = `otp:ip:${ip}`;
  const lock = await activeLock([kUser, kIp]);
  if (lock.locked) return lockedResponse(lock.retryAfterSec, "la saisie du code est bloquée");
  return wrongCode(kUser, kIp);
});
