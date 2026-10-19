import "server-only";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "../db";
import { clientCreds, endpoints, githubProfile, googleProfile, randomToken, type OAuthProfile, type OAuthProviderId } from "./core";

const secure = process.env.NODE_ENV === "production";
const key = (purpose: string) => new TextEncoder().encode(`${process.env.SESSION_SECRET ?? ""}:oauth:${purpose}`);

/* ---------- Cookie d'état (state + PKCE), 10 min, httpOnly, limité à /api/auth ---------- */
export const STATE_COOKIE = "cvafri_oauth";
export const STATE_MAX_AGE = 600;
export const stateCookieOptions = { httpOnly: true, secure, sameSite: "lax" as const, path: "/api/auth", maxAge: STATE_MAX_AGE };
export type OAuthState = { p: OAuthProviderId; s: string; v: string; next: string; ref?: string };

export const signState = (st: OAuthState) => new SignJWT({ ...st }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(`${STATE_MAX_AGE}s`).sign(key("state"));
export async function readState(token: string | undefined): Promise<OAuthState | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key("state"), { algorithms: ["HS256"] });
    if ((payload.p !== "google" && payload.p !== "github") || typeof payload.s !== "string" || typeof payload.v !== "string") return null;
    return { p: payload.p, s: payload.s, v: payload.v, next: typeof payload.next === "string" ? payload.next : "/dashboard", ref: typeof payload.ref === "string" ? payload.ref : undefined };
  } catch {
    return null;
  }
}

/* ---------- Inscription en attente (acceptation des CGU/CGV), 15 min ---------- */
export const SIGNUP_COOKIE = "cvafri_oauth_signup";
export const SIGNUP_MAX_AGE = 900;
export const signupCookieOptions = { httpOnly: true, secure, sameSite: "lax" as const, path: "/", maxAge: SIGNUP_MAX_AGE };
export type OAuthSignup = { p: OAuthProviderId; id: string; email: string; name: string; ref?: string; next: string };

export const signSignup = (s: OAuthSignup) => new SignJWT({ ...s }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(`${SIGNUP_MAX_AGE}s`).sign(key("signup"));
export async function readSignup(token: string | undefined): Promise<OAuthSignup | null> {
  if (!token) return null;
  try {
    const { payload: x } = await jwtVerify(token, key("signup"), { algorithms: ["HS256"] });
    if ((x.p !== "google" && x.p !== "github") || typeof x.id !== "string" || typeof x.email !== "string" || typeof x.name !== "string") return null;
    return { p: x.p, id: x.id, email: x.email, name: x.name, ref: typeof x.ref === "string" ? x.ref : undefined, next: typeof x.next === "string" ? x.next : "/dashboard" };
  } catch {
    return null;
  }
}

/* ---------- Échange du code et profil ---------- */
const TIMEOUT = () => AbortSignal.timeout(10_000);
const form = (o: Record<string, string>) => new URLSearchParams(o).toString();

export async function fetchProfile(p: OAuthProviderId, code: string, verifier: string, redirectUri: string): Promise<OAuthProfile | null> {
  const { id, secret } = clientCreds(p);
  if (p === "google") {
    const ep = endpoints("google");
    const t = await fetch(ep.token, {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: form({ code, client_id: id, client_secret: secret, redirect_uri: redirectUri, grant_type: "authorization_code", code_verifier: verifier }), signal: TIMEOUT(),
    });
    const tj = (await t.json().catch(() => ({}))) as { access_token?: string };
    if (!t.ok || !tj.access_token) { console.warn("[oauth] google : échange du code refusé", t.status); return null; }
    const u = await fetch(ep.userinfo, { headers: { Authorization: `Bearer ${tj.access_token}` }, signal: TIMEOUT() });
    if (!u.ok) return null;
    return googleProfile(await u.json());
  }
  const gh = endpoints("github");
  const t = await fetch(gh.token, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: form({ code, client_id: id, client_secret: secret, redirect_uri: redirectUri, code_verifier: verifier }), signal: TIMEOUT(),
  });
  const tj = (await t.json().catch(() => ({}))) as { access_token?: string; error?: string };
  if (!t.ok || !tj.access_token) { console.warn("[oauth] github : échange du code refusé", t.status, tj.error ?? ""); return null; }
  const h = { Authorization: `Bearer ${tj.access_token}`, Accept: "application/vnd.github+json", "User-Agent": "CVafri", "X-GitHub-Api-Version": "2022-11-28" };
  const [u, e] = await Promise.all([fetch(gh.user, { headers: h, signal: TIMEOUT() }), fetch(gh.emails, { headers: h, signal: TIMEOUT() })]);
  if (!u.ok) return null;
  return githubProfile(await u.json(), e.ok ? await e.json() : []);
}

/* ---------- Résolution du compte ---------- */
export type Resolution =
  | { kind: "login"; user: { id: string; role: string; sessionVersion: number }; how: "existing" | "linked" }
  | { kind: "signup"; email: string }
  | { kind: "error"; code: "email" | "admin" };

/**
 * 1) compte déjà lié → connexion ; 2) adresse vérifiée identique à un compte → liaison puis connexion ;
 * 3) sinon → inscription (étape CGU/CGV). Les administrateurs ne peuvent pas se connecter via OAuth.
 */
export async function resolveAccount(pr: OAuthProfile): Promise<Resolution> {
  const linked = await prisma.oAuthAccount.findUnique({ where: { provider_providerAccountId: { provider: pr.provider, providerAccountId: pr.id } }, include: { user: { select: { id: true, role: true, sessionVersion: true } } } });
  if (linked) {
    if (linked.user.role === "ADMIN") return { kind: "error", code: "admin" };
    await prisma.oAuthAccount.update({ where: { id: linked.id }, data: { lastLoginAt: new Date() } });
    return { kind: "login", user: linked.user, how: "existing" };
  }
  if (!pr.email) return { kind: "error", code: "email" };
  const user = await prisma.user.findUnique({ where: { email: pr.email }, select: { id: true, role: true, sessionVersion: true, emailVerifiedAt: true } });
  if (!user) return { kind: "signup", email: pr.email };
  if (user.role === "ADMIN") return { kind: "error", code: "admin" };
  // Compte jamais vérifié (créé par quelqu'un d'autre ?) : le fournisseur prouve la possession de l'adresse,
  // on neutralise le mot de passe inconnu et on révoque les sessions existantes (anti pré-détournement).
  const unverified = !user.emailVerifiedAt;
  const updated = await prisma.$transaction(async (tx) => {
    await tx.oAuthAccount.create({ data: { userId: user.id, provider: pr.provider, providerAccountId: pr.id, email: pr.email! } });
    return tx.user.update({
      where: { id: user.id },
      data: unverified ? { emailVerifiedAt: new Date(), passwordHash: await unusablePasswordHash(), hasPassword: false, sessionVersion: { increment: 1 } } : {},
      select: { id: true, role: true, sessionVersion: true },
    });
  });
  return { kind: "login", user: updated, how: "linked" };
}

/** Mot de passe aléatoire inconnu de tous (compte OAuth : « Mot de passe oublié » permet d'en définir un). */
export const unusablePasswordHash = () => bcrypt.hash(randomToken(32), 10);
