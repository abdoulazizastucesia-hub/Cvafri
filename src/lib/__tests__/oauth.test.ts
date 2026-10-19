import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { authorizeUrl, callbackUrl, cleanName, endpoints, enabledProviders, githubProfile, googleProfile, oauthOrigin, pickGithubEmail, pkceChallenge, providerEnabled, safeNext, sameState } from "../oauth/core";
import { isEmbeddedBrowser, OAUTH_ERRORS } from "../oauth/shared";

describe("OAuth — drapeaux", () => {
  it("fournisseur actif seulement avec identifiant ET secret", () => {
    expect(providerEnabled("google", {})).toBe(false);
    expect(providerEnabled("google", { GOOGLE_CLIENT_ID: "id" })).toBe(false);
    expect(providerEnabled("google", { GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: " " })).toBe(false);
    expect(providerEnabled("google", { GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "s" })).toBe(true);
    expect(enabledProviders({ GITHUB_CLIENT_ID: "a", GITHUB_CLIENT_SECRET: "b" })).toEqual(["github"]);
    expect(enabledProviders({})).toEqual([]);
  });
});

describe("OAuth — URL d'autorisation", () => {
  it("redirect_uri exacte sur cvafri.tech en production", () => {
    const o = oauthOrigin("https://cvafri.vercel.app", { VERCEL_ENV: "production" });
    expect(callbackUrl(o, "google")).toBe("https://cvafri.tech/api/auth/callback/google");
    expect(callbackUrl(o, "github")).toBe("https://cvafri.tech/api/auth/callback/github");
    expect(oauthOrigin("http://localhost:3100", {})).toBe("http://localhost:3100");
  });
  it("Google : PKCE S256, scope OIDC, state", () => {
    const u = new URL(authorizeUrl("google", { clientId: "cid", redirectUri: "https://cvafri.tech/api/auth/callback/google", state: "st", challenge: "ch" }, {}));
    expect(u.origin + u.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    expect(u.searchParams.get("client_id")).toBe("cid");
    expect(u.searchParams.get("redirect_uri")).toBe("https://cvafri.tech/api/auth/callback/google");
    expect(u.searchParams.get("code_challenge_method")).toBe("S256");
    expect(u.searchParams.get("code_challenge")).toBe("ch");
    expect(u.searchParams.get("scope")).toBe("openid email profile");
    expect(u.searchParams.get("state")).toBe("st");
  });
  it("GitHub : scope user:email", () => {
    const u = new URL(authorizeUrl("github", { clientId: "gid", redirectUri: "https://cvafri.tech/api/auth/callback/github", state: "s", challenge: "c" }, {}));
    expect(u.origin + u.pathname).toBe("https://github.com/login/oauth/authorize");
    expect(u.searchParams.get("scope")).toContain("user:email");
  });
  it("faux fournisseur de test jamais utilisé sur Vercel", () => {
    expect(endpoints("google", { OAUTH_TEST_BASE: "http://localhost:9" }).token).toBe("http://localhost:9/google/token");
    expect(endpoints("google", { OAUTH_TEST_BASE: "http://localhost:9", VERCEL: "1" }).token).toBe("https://oauth2.googleapis.com/token");
  });
  it("PKCE conforme RFC 7636", () => {
    const v = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
    expect(pkceChallenge(v)).toBe("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
    expect(pkceChallenge(v)).toBe(createHash("sha256").update(v).digest("base64url"));
  });
});

describe("OAuth — sécurité", () => {
  it("state comparé strictement", () => {
    expect(sameState("abc", "abc")).toBe(true);
    expect(sameState("abc", "abd")).toBe(false);
    expect(sameState("abc", "abcd")).toBe(false);
    expect(sameState(null, "abc")).toBe(false);
    expect(sameState("", "")).toBe(false);
  });
  it("pas de redirection ouverte", () => {
    expect(safeNext("/dashboard/cv")).toBe("/dashboard/cv");
    expect(safeNext("//evil.example")).toBe("/dashboard");
    expect(safeNext("/\\evil.example")).toBe("/dashboard");
    expect(safeNext("https://evil.example")).toBe("/dashboard");
    expect(safeNext(undefined)).toBe("/dashboard");
  });
});

describe("OAuth — profils", () => {
  it("GitHub : uniquement l'adresse principale vérifiée", () => {
    expect(pickGithubEmail([{ email: "a@x.com", primary: false, verified: true }, { email: "B@X.com", primary: true, verified: true }])).toBe("b@x.com");
    expect(pickGithubEmail([{ email: "a@x.com", primary: true, verified: false }, { email: "c@x.com", primary: false, verified: true }])).toBeNull();
    expect(pickGithubEmail({})).toBeNull();
    expect(githubProfile({ id: 42, login: "awa" }, [])).toEqual({ provider: "github", id: "42", email: null, name: "awa" });
  });
  it("Google : e-mail ignoré s'il n'est pas vérifié", () => {
    expect(googleProfile({ sub: "1", email: "A@gmail.com", email_verified: true, name: "Awa K" })).toEqual({ provider: "google", id: "1", email: "a@gmail.com", name: "Awa K" });
    expect(googleProfile({ sub: "1", email: "a@gmail.com", email_verified: false })?.email).toBeNull();
    expect(googleProfile({ email: "a@gmail.com" })).toBeNull();
  });
  it("nom nettoyé", () => {
    expect(cleanName("  Awa   Kaboré ", "x@y.z")).toBe("Awa Kaboré");
    expect(cleanName("", "moussa@y.z")).toBe("moussa");
    expect(cleanName("x".repeat(100), "a@b.c")).toHaveLength(80);
  });
});

describe("OAuth — navigateurs intégrés", () => {
  it("détecte WhatsApp / Facebook / webview Android", () => {
    expect(isEmbeddedBrowser("Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 WhatsApp/2.24")).toBe(true);
    expect(isEmbeddedBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605.1.15 [FBAN/FBIOS;FBAV/450.0]")).toBe(true);
    expect(isEmbeddedBrowser("Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36")).toBe(false);
    expect(isEmbeddedBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1")).toBe(false);
  });
  it("messages d'erreur en français", () => { expect(OAUTH_ERRORS.email).toMatch(/adresse e-mail vérifiée/); });
});
