import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { loginSchema, firstError } from "@/lib/validation";
import { signSession, cookieOptions, SESSION_COOKIE } from "@/lib/session";
import { clientIp } from "@/lib/rate-limit";
import { activeLock, lockedResponse, pruneThrottle, recordFailure, resetKeys } from "@/lib/throttle";
import { SECURITY as S } from "@/lib/security-config";
import { readJson, safe } from "@/lib/api";
import { verificationEnabled } from "@/lib/email/config";

// Hash factice pour un temps de réponse constant si l'e-mail n'existe pas.
const DUMMY_HASH = bcrypt.hashSync("cvafri-dummy-password", 12);

export async function POST(req: Request) {
  return safe(async () => {
    const ip = clientIp(req.headers);
    const parsed = loginSchema.safeParse(await readJson(req));
    if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
    const { email, password } = parsed.data;
    const kEmail = `login:email:${email}`;
    const kIp = `login:ip:${ip}`;

    // Verrou partagé entre instances (base de données), vérifié avant tout calcul de mot de passe.
    const lock = await activeLock([kEmail, kIp]);
    if (lock.locked) return lockedResponse(lock.retryAfterSec, "la connexion est bloquée");

    const user = await prisma.user.findUnique({ where: { email } });
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) {
      // Même traitement que l'e-mail existe ou non (pas d'énumération de comptes).
      const [e, i] = await Promise.all([
        recordFailure(kEmail, S.LOGIN_MAX_FAILURES_PER_EMAIL, S.LOGIN_FAILURE_WINDOW_MS, S.LOGIN_LOCK_MS),
        recordFailure(kIp, S.LOGIN_MAX_FAILURES_PER_IP, S.LOGIN_FAILURE_WINDOW_MS, S.LOGIN_LOCK_MS),
      ]);
      void pruneThrottle();
      if (e.lock.locked || i.lock.locked) return lockedResponse(Math.max(e.lock.retryAfterSec, i.lock.retryAfterSec), "la connexion est bloquée");
      const left = Math.min(S.LOGIN_MAX_FAILURES_PER_EMAIL - e.count, S.LOGIN_MAX_FAILURES_PER_IP - i.count);
      const hint = left <= 2 ? ` Encore ${left} essai${left > 1 ? "s" : ""} avant un blocage de ${Math.round(S.LOGIN_LOCK_MS / 60000)} min.` : "";
      return NextResponse.json({ error: `E-mail ou mot de passe incorrect.${hint}`, attemptsLeft: left }, { status: 401 });
    }

    await resetKeys([kEmail, kIp]);
    const verified = !!user.emailVerifiedAt || !verificationEnabled();
    const token = await signSession({ sub: user.id, role: user.role === "ADMIN" ? "ADMIN" : "USER", verified, sv: user.sessionVersion });
    const res = NextResponse.json({ ok: true, verify: !verified });
    res.cookies.set(SESSION_COOKIE, token, cookieOptions);
    return res;
  });
}
