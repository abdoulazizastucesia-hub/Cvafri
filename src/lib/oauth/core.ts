// OAuth Google / GitHub — partie pure (sans base ni cookies), testable unitairement.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export type OAuthProviderId = "google" | "github";
export const OAUTH_PROVIDERS: OAuthProviderId[] = ["google", "github"];

/** Domaine sur lequel le parcours OAuth s'exécute (URI de redirection déclarées chez Google/GitHub). */
export const OAUTH_ORIGIN = "https://cvafri.tech";

type Env = Record<string, string | undefined>;
const creds = (p: OAuthProviderId, env: Env) =>
  p === "google"
    ? { id: (env.GOOGLE_CLIENT_ID || "").trim(), secret: (env.GOOGLE_CLIENT_SECRET || "").trim() }
    : { id: (env.GITHUB_CLIENT_ID || "").trim(), secret: (env.GITHUB_CLIENT_SECRET || "").trim() };

/** Fournisseur actif seulement si identifiant ET secret sont configurés. */
export const providerEnabled = (p: OAuthProviderId, env: Env = process.env) => { const c = creds(p, env); return !!(c.id && c.secret); };
export const enabledProviders = (env: Env = process.env) => OAUTH_PROVIDERS.filter((p) => providerEnabled(p, env));
export const clientCreds = (p: OAuthProviderId, env: Env = process.env) => creds(p, env);
export const asProvider = (v: string | undefined | null): OAuthProviderId | null => (v === "google" || v === "github" ? v : null);

/** Origine des URI de redirection : cvafri.tech en production, sinon l'origine courante (local / tests). */
export function oauthOrigin(currentOrigin: string, env: Env = process.env) {
  return env.VERCEL_ENV === "production" ? OAUTH_ORIGIN : (env.OAUTH_ORIGIN || currentOrigin).replace(/\/+$/, "");
}
export const callbackUrl = (origin: string, p: OAuthProviderId) => `${origin}/api/auth/callback/${p}`;

export const randomToken = (bytes = 32) => randomBytes(bytes).toString("base64url");
/** PKCE S256 : code_challenge = BASE64URL(SHA256(verifier)). */
export const pkceChallenge = (verifier: string) => createHash("sha256").update(verifier).digest("base64url");

/**
 * Points d'accès des fournisseurs. OAUTH_TEST_BASE (faux fournisseur des tests e2e) n'est JAMAIS pris en compte sur Vercel.
 */
type GoogleEp = { authorize: string; token: string; userinfo: string };
type GithubEp = { authorize: string; token: string; user: string; emails: string };
export function endpoints(p: "google", env?: Env): GoogleEp;
export function endpoints(p: "github", env?: Env): GithubEp;
export function endpoints(p: OAuthProviderId, env: Env = process.env): GoogleEp | GithubEp {
  const t = !env.VERCEL && env.OAUTH_TEST_BASE ? env.OAUTH_TEST_BASE.replace(/\/+$/, "") : "";
  if (p === "google") return {
    authorize: t ? `${t}/google/authorize` : "https://accounts.google.com/o/oauth2/v2/auth",
    token: t ? `${t}/google/token` : "https://oauth2.googleapis.com/token",
    userinfo: t ? `${t}/google/userinfo` : "https://openidconnect.googleapis.com/v1/userinfo",
  };
  return {
    authorize: t ? `${t}/github/authorize` : "https://github.com/login/oauth/authorize",
    token: t ? `${t}/github/token` : "https://github.com/login/oauth/access_token",
    user: t ? `${t}/github/user` : "https://api.github.com/user",
    emails: t ? `${t}/github/user/emails` : "https://api.github.com/user/emails",
  };
}

export function authorizeUrl(p: OAuthProviderId, o: { clientId: string; redirectUri: string; state: string; challenge: string }, env: Env = process.env) {
  if (p === "google") {
    const u = new URL(endpoints("google", env).authorize);
    u.search = new URLSearchParams({
      client_id: o.clientId, redirect_uri: o.redirectUri, response_type: "code", scope: "openid email profile",
      state: o.state, code_challenge: o.challenge, code_challenge_method: "S256", prompt: "select_account", access_type: "online",
    }).toString();
    return u.toString();
  }
  const u = new URL(endpoints("github", env).authorize);
  u.search = new URLSearchParams({ client_id: o.clientId, redirect_uri: o.redirectUri, scope: "read:user user:email", state: o.state, allow_signup: "true", code_challenge: o.challenge, code_challenge_method: "S256" }).toString();
  return u.toString();
}

/** Comparaison à temps constant de l'état reçu et de l'état mémorisé. */
export function sameState(a: string | null | undefined, b: string | null | undefined) {
  if (!a || !b) return false;
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Destination interne uniquement (anti open-redirect). */
export function safeNext(next: unknown, fallback = "/dashboard") {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\") || next.length > 300) return fallback;
  return next;
}

/** GitHub : seule l'adresse principale ET vérifiée est acceptée. */
export function pickGithubEmail(list: unknown): string | null {
  if (!Array.isArray(list)) return null;
  const e = list.find((x) => x && x.primary === true && x.verified === true && typeof x.email === "string");
  return e ? String(e.email).trim().toLowerCase() : null;
}

export type OAuthProfile = { provider: OAuthProviderId; id: string; email: string | null; name: string };

/** Normalise le profil Google (userinfo OIDC) : e-mail retenu seulement s'il est vérifié. */
export function googleProfile(u: { sub?: unknown; email?: unknown; email_verified?: unknown; name?: unknown; given_name?: unknown }): OAuthProfile | null {
  if (typeof u.sub !== "string" || !u.sub) return null;
  const verified = u.email_verified === true || u.email_verified === "true";
  const email = verified && typeof u.email === "string" ? u.email.trim().toLowerCase() : null;
  const name = String(u.name || u.given_name || (email ? email.split("@")[0] : "") || "").trim();
  return { provider: "google", id: u.sub, email, name };
}

export function githubProfile(u: { id?: unknown; login?: unknown; name?: unknown }, emails: unknown): OAuthProfile | null {
  if (typeof u.id !== "number" && typeof u.id !== "string") return null;
  const email = pickGithubEmail(emails);
  const name = String(u.name || u.login || (email ? email.split("@")[0] : "") || "").trim();
  return { provider: "github", id: String(u.id), email, name };
}

/** Nom affichable conforme au schéma d'inscription (2 à 80 caractères). */
export function cleanName(name: string, email: string) {
  const n = name.replace(/\s+/g, " ").trim().slice(0, 80);
  return n.length >= 2 ? n : (email.split("@")[0] || "Utilisateur").slice(0, 80).padEnd(2, "_");
}

export { OAUTH_ERRORS, isEmbeddedBrowser, PROVIDER_LABEL } from "./shared";
