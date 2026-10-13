import { describe, it, expect, beforeAll } from "vitest";
import { originAllowed, bodyTooLarge, MAX_API_BODY_BYTES } from "../request-guard";
import { signSession, verifySession } from "../session";

const H = (o: Record<string, string>) => new Headers(o);

describe("anti-CSRF (contrôle d'origine)", () => {
  it("laisse passer les lectures", () => {
    expect(originAllowed("GET", H({ origin: "https://evil.example", host: "cvafri.vercel.app" }))).toBe(true);
  });
  it("accepte une mutation du même site", () => {
    expect(originAllowed("POST", H({ origin: "https://cvafri.vercel.app", host: "cvafri.vercel.app" }))).toBe(true);
    expect(originAllowed("DELETE", H({ origin: "https://cvafri.vercel.app", "x-forwarded-host": "cvafri.vercel.app", host: "internal" }))).toBe(true);
  });
  it("refuse une mutation d'un autre site", () => {
    expect(originAllowed("POST", H({ origin: "https://evil.example", host: "cvafri.vercel.app" }))).toBe(false);
    expect(originAllowed("PUT", H({ origin: "https://cvafri.vercel.app.evil.example", host: "cvafri.vercel.app" }))).toBe(false);
    expect(originAllowed("POST", H({ origin: "null", host: "cvafri.vercel.app" }))).toBe(false);
    expect(originAllowed("POST", H({ "sec-fetch-site": "cross-site", host: "cvafri.vercel.app" }))).toBe(false);
  });
  it("tolère un client sans Origin (non navigateur)", () => {
    expect(originAllowed("POST", H({ host: "cvafri.vercel.app" }))).toBe(true);
  });
});

describe("taille des corps", () => {
  it("refuse au-delà de la limite", () => {
    expect(bodyTooLarge(H({ "content-length": String(MAX_API_BODY_BYTES + 1) }))).toBe(true);
    expect(bodyTooLarge(H({ "content-length": "2048" }))).toBe(false);
    expect(bodyTooLarge(H({}))).toBe(false);
  });
});

describe("session signée avec version (révocation)", () => {
  beforeAll(() => {
    process.env.SESSION_SECRET = "x".repeat(48);
  });
  it("transporte la version de session", async () => {
    const t = await signSession({ sub: "u1", role: "USER", sv: 3 });
    expect((await verifySession(t))?.sv).toBe(3);
  });
  it("un ancien jeton sans version vaut 0", async () => {
    const t = await signSession({ sub: "u1", role: "USER" });
    expect((await verifySession(t))?.sv).toBe(0);
  });
  it("rejette un jeton falsifié ou signé avec un autre secret", async () => {
    const t = await signSession({ sub: "u1", role: "USER" });
    const [h, p, s] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "u1", role: "ADMIN", sv: 0 })).toString("base64url");
    expect(await verifySession(`${h}.${forged}.${s}`)).toBeNull();
    expect(await verifySession(`${h}.${p}.`)).toBeNull();
    process.env.SESSION_SECRET = "y".repeat(48);
    expect(await verifySession(t)).toBeNull();
    process.env.SESSION_SECRET = "x".repeat(48);
  });
  it("rejette alg none", async () => {
    const h = Buffer.from(JSON.stringify({ alg: "none" })).toString("base64url");
    const p = Buffer.from(JSON.stringify({ sub: "u1", role: "ADMIN" })).toString("base64url");
    expect(await verifySession(`${h}.${p}.`)).toBeNull();
  });
});
