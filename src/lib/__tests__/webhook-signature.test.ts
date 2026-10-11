import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { signWebhook, verifyWebhookSignature } from "../payments/signature";

const secret = "whsec_test_123";
const body = JSON.stringify({ event: "transaction.success", data: { id: "9c3f2a10", status: "SUCCESS", amount: "3500.00" } });
const ts = "1791720000";
const now = Number(ts) + 10;

describe("signature webhook SasPay", () => {
  it("correspond à l'exemple de la doc : HMAC-SHA256 hex de `${timestamp}.${body}`", () => {
    const expected = createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex");
    expect(signWebhook(body, ts, secret)).toBe(expected);
    expect(expected).toMatch(/^[0-9a-f]{64}$/);
  });
  it("accepte une signature valide", () => expect(verifyWebhookSignature(body, signWebhook(body, ts, secret), ts, secret, now)).toEqual({ ok: true }));
  it("refuse un corps modifié (même d'un espace)", () => {
    const sig = signWebhook(body, ts, secret);
    expect(verifyWebhookSignature(body.replace("3500.00", "1.00"), sig, ts, secret, now)).toEqual({ ok: false, reason: "mismatch" });
    expect(verifyWebhookSignature(body + " ", sig, ts, secret, now).ok).toBe(false);
  });
  it("refuse un mauvais secret", () => expect(verifyWebhookSignature(body, signWebhook(body, ts, "autre"), ts, secret, now).ok).toBe(false));
  it("refuse un horodatage rajeuni (la signature couvre le timestamp)", () => {
    const sig = signWebhook(body, ts, secret);
    expect(verifyWebhookSignature(body, sig, String(Number(ts) + 5), secret, now).ok).toBe(false);
  });
  it("refuse un webhook de plus de 5 minutes (rejeu)", () => {
    const sig = signWebhook(body, ts, secret);
    expect(verifyWebhookSignature(body, sig, ts, secret, Number(ts) + 301)).toEqual({ ok: false, reason: "stale" });
    expect(verifyWebhookSignature(body, sig, ts, secret, Number(ts) - 301)).toEqual({ ok: false, reason: "stale" });
    expect(verifyWebhookSignature(body, sig, ts, secret, Number(ts) + 299).ok).toBe(true);
  });
  it("refuse en-têtes absents, secret absent ou horodatage non numérique", () => {
    const sig = signWebhook(body, ts, secret);
    expect(verifyWebhookSignature(body, null, ts, secret, now)).toEqual({ ok: false, reason: "missing" });
    expect(verifyWebhookSignature(body, sig, null, secret, now)).toEqual({ ok: false, reason: "missing" });
    expect(verifyWebhookSignature(body, sig, ts, "", now)).toEqual({ ok: false, reason: "missing" });
    expect(verifyWebhookSignature(body, sig, "abc", secret, now).ok).toBe(false);
  });
  it("accepte la signature en majuscules / avec espaces et refuse une longueur différente", () => {
    const sig = signWebhook(body, ts, secret);
    expect(verifyWebhookSignature(body, ` ${sig.toUpperCase()} `, ts, secret, now).ok).toBe(true);
    expect(verifyWebhookSignature(body, sig.slice(0, 63), ts, secret, now).ok).toBe(false);
  });
});
