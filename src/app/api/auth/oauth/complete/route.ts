import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, readJson, safe } from "@/lib/api";
import { providerEnabled, safeNext } from "@/lib/oauth/core";
import { readSignup, resolveAccount, SIGNUP_COOKIE, signupCookieOptions, unusablePasswordHash } from "@/lib/oauth/server";
import { SESSION_COOKIE, cookieOptions, signSession } from "@/lib/session";
import { PENDING_COOKIE, pendingCookieOptions } from "@/lib/pending";
import { REF_COOKIE, referrerIdForCode } from "@/lib/referral";
import { clientIp } from "@/lib/rate-limit";
import { retryText, takeQuota } from "@/lib/throttle";
import { SECURITY as S } from "@/lib/security-config";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères.").max(80, "Nom trop long."),
  // Acceptation explicite, exigée côté serveur.
  acceptCgv: z.literal(true, { errorMap: () => ({ message: "Accepte les CGU/CGV et la politique de confidentialité pour créer ton compte." }) }),
});

/** Fin d'inscription Google/GitHub : création du compte (e-mail vérifié par le fournisseur) après acceptation des CGU/CGV. */
export async function POST(req: Request) {
  return safe(async () => {
    const rl = await takeQuota(`register:ip:${clientIp(req.headers)}`, S.REGISTER_MAX_PER_IP_HOUR, 3_600_000);
    if (!rl.ok) return jsonError(`Trop d'inscriptions depuis cette connexion. Réessaie dans ${retryText(rl.retryAfterSec)}.`, 429);
    const jar = await cookies();
    const su = await readSignup(jar.get(SIGNUP_COOKIE)?.value);
    if (!su || !providerEnabled(su.p)) return NextResponse.json({ error: "Ton inscription a expiré. Recommence avec Google ou GitHub.", expired: true }, { status: 400 });
    const parsed = schema.safeParse(await readJson(req));
    if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Données invalides.");

    const finish = (user: { id: string; role: string; sessionVersion: number }, status = 201) =>
      signSession({ sub: user.id, role: user.role === "ADMIN" ? "ADMIN" : "USER", verified: true, sv: user.sessionVersion }).then((token) => {
        const res = NextResponse.json({ ok: true, next: safeNext(su.next) }, { status });
        res.cookies.set(SESSION_COOKIE, token, cookieOptions);
        res.cookies.set(SIGNUP_COOKIE, "", { ...signupCookieOptions, maxAge: 0 });
        res.cookies.set(REF_COOKIE, "", { ...cookieOptions, maxAge: 0 });
        res.cookies.set(PENDING_COOKIE, "", { ...pendingCookieOptions, maxAge: 0 });
        return res;
      });

    // Course possible (compte créé entre-temps, même onglet ouvert deux fois) : on reprend la résolution normale.
    const again = await resolveAccount({ provider: su.p, id: su.id, email: su.email, name: su.name });
    if (again.kind === "login") return finish(again.user, 200);
    if (again.kind === "error") return jsonError("Ce compte doit se connecter avec son e-mail et son mot de passe.", 403);

    const referredById = await referrerIdForCode(su.ref ?? jar.get(REF_COOKIE)?.value);
    const now = new Date();
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name, email: su.email, passwordHash: await unusablePasswordHash(), role: "USER", referredById,
        emailVerifiedAt: now, termsAcceptedAt: now, hasPassword: false,
        oauthAccounts: { create: { provider: su.p, providerAccountId: su.id, email: su.email } },
      },
      select: { id: true, role: true, sessionVersion: true },
    });
    console.info(`[auth] oauth ${su.p} inscription user=${user.id}${referredById ? " (parrainé)" : ""}`);
    return finish(user);
  });
}
