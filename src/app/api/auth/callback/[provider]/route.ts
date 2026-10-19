import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { asProvider, callbackUrl, cleanName, oauthOrigin, providerEnabled, sameState } from "@/lib/oauth/core";
import { fetchProfile, readState, resolveAccount, signSignup, SIGNUP_COOKIE, signupCookieOptions, STATE_COOKIE, stateCookieOptions } from "@/lib/oauth/server";
import { SESSION_COOKIE, cookieOptions, signSession } from "@/lib/session";
import { PENDING_COOKIE, pendingCookieOptions } from "@/lib/pending";
import { clientIp } from "@/lib/rate-limit";
import { takeQuota } from "@/lib/throttle";
import { SECURITY as S } from "@/lib/security-config";

import { knownOrigin, SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Retour du fournisseur : vérification du state (cookie signé), échange du code (PKCE), puis connexion / liaison / inscription. */
export async function GET(req: Request, props: { params: Promise<{ provider: string }> }) {
  const p = asProvider((await props.params).provider);
  const url = new URL(req.url);
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? url.host).split(",")[0].trim().toLowerCase();
  const here = process.env.VERCEL_ENV === "production" ? (knownOrigin(host) ?? SITE_URL) : url.origin; // jamais un hôte arbitraire
  const fail = (code: string) => {
    const r = NextResponse.redirect(`${here}/connexion?oauth=${code}`, 303);
    r.cookies.set(STATE_COOKIE, "", { ...stateCookieOptions, maxAge: 0 });
    r.headers.set("Cache-Control", "no-store");
    return r;
  };
  if (!p || !providerEnabled(p)) return fail("indisponible");
  const rl = await takeQuota(`oauth:cb:${clientIp(req.headers)}`, S.OAUTH_MAX_PER_IP_HOUR, 3_600_000);
  if (!rl.ok) return fail("limite");

  const st = await readState((await cookies()).get(STATE_COOKIE)?.value);
  if (url.searchParams.get("error")) return fail("annule");
  const code = url.searchParams.get("code");
  if (!st || st.p !== p || !sameState(url.searchParams.get("state"), st.s) || !code || code.length > 512) return fail("etat");

  let profile;
  try {
    profile = await fetchProfile(p, code, st.v, callbackUrl(oauthOrigin(here), p));
  } catch (e) {
    console.error("[oauth] erreur fournisseur :", p, e instanceof Error ? e.message : "inconnue");
  }
  if (!profile) return fail("echec");

  const r = await resolveAccount(profile);
  if (r.kind === "error") { console.info(`[auth] oauth ${p} refusé : ${r.code}`); return fail(r.code); }

  if (r.kind === "signup") {
    // Nouveau compte : étape d'acceptation des CGU/CGV avant toute création.
    const res = NextResponse.redirect(`${here}/inscription/terminer`, 303);
    res.cookies.set(STATE_COOKIE, "", { ...stateCookieOptions, maxAge: 0 });
    res.cookies.set(SIGNUP_COOKIE, await signSignup({ p, id: profile.id, email: r.email, name: cleanName(profile.name, r.email), ref: st.ref, next: st.next }), signupCookieOptions);
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  console.info(`[auth] oauth ${p} connexion (${r.how}) user=${r.user.id}`);
  const res = NextResponse.redirect(`${here}${st.next}`, 303);
  res.cookies.set(STATE_COOKIE, "", { ...stateCookieOptions, maxAge: 0 });
  res.cookies.set(PENDING_COOKIE, "", { ...pendingCookieOptions, maxAge: 0 });
  res.cookies.set(SESSION_COOKIE, await signSession({ sub: r.user.id, role: r.user.role === "ADMIN" ? "ADMIN" : "USER", verified: true, sv: r.user.sessionVersion }), cookieOptions);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
