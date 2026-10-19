import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { asProvider, authorizeUrl, callbackUrl, clientCreds, oauthOrigin, OAUTH_ORIGIN, pkceChallenge, providerEnabled, randomToken, safeNext } from "@/lib/oauth/core";
import { signState, STATE_COOKIE, stateCookieOptions } from "@/lib/oauth/server";
import { clientIp } from "@/lib/rate-limit";
import { takeQuota } from "@/lib/throttle";
import { SECURITY as S } from "@/lib/security-config";
import { REF_COOKIE } from "@/lib/referral";
import { normalizeReferralCode } from "@/lib/referral-core";

import { knownOrigin, SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const back = (origin: string, code: string, mode: string | null) => NextResponse.redirect(`${origin}/${mode === "inscription" ? "inscription" : "connexion"}?oauth=${code}`, 303);

/** Démarrage OAuth : state + PKCE mémorisés dans un cookie signé (10 min), puis redirection vers le fournisseur. */
export async function GET(req: Request, props: { params: Promise<{ provider: string }> }) {
  const p = asProvider((await props.params).provider);
  const url = new URL(req.url);
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? url.host).split(",")[0].trim().toLowerCase();
  const here = process.env.VERCEL_ENV === "production" ? (knownOrigin(host) ?? SITE_URL) : url.origin; // jamais un hôte arbitraire
  const mode = url.searchParams.get("mode");
  if (!p || !providerEnabled(p)) return back(here, "indisponible", mode);

  // Le parcours s'exécute toujours sur cvafri.tech (URI de redirection déclarées) : on y renvoie le démarrage.
  if (process.env.VERCEL_ENV === "production" && host !== new URL(OAUTH_ORIGIN).host) {
    const to = new URL(`${OAUTH_ORIGIN}${url.pathname}`);
    url.searchParams.forEach((v, k) => to.searchParams.set(k, v));
    const refCookie = normalizeReferralCode((await cookies()).get(REF_COOKIE)?.value);
    if (!to.searchParams.get("ref") && refCookie) to.searchParams.set("ref", refCookie); // le cookie ne suit pas le changement de domaine
    return NextResponse.redirect(to.toString(), 307);
  }

  const rl = await takeQuota(`oauth:start:${clientIp(req.headers)}`, S.OAUTH_MAX_PER_IP_HOUR, 3_600_000);
  if (!rl.ok) return back(here, "limite", mode);

  const origin = oauthOrigin(here);
  const state = randomToken(32);
  const verifier = randomToken(48);
  const ref = normalizeReferralCode(url.searchParams.get("ref")) || normalizeReferralCode((await cookies()).get(REF_COOKIE)?.value) || undefined;
  const { id } = clientCreds(p);
  const res = NextResponse.redirect(authorizeUrl(p, { clientId: id, redirectUri: callbackUrl(origin, p), state, challenge: pkceChallenge(verifier) }), 303);
  res.cookies.set(STATE_COOKIE, await signState({ p, s: state, v: verifier, next: safeNext(url.searchParams.get("next")), ref }), stateCookieOptions);
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "no-referrer");
  return res;
}
