// Signature des webhooks SasPay : HMAC-SHA256 hex (minuscules) de `${timestamp}.${corpsBrut}`.
// Doc : https://docs.saspay.me/api-reference/webhooks#sécurité--vérifier-la-signature
import { createHmac, timingSafeEqual } from "node:crypto";

export const WEBHOOK_TOLERANCE_SECONDS = 300;

export function signWebhook(rawBody: string, timestamp: string | number, secret: string) {
  return createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
}

export type SignatureCheck = { ok: true } | { ok: false; reason: "missing" | "stale" | "mismatch" };

/** Vérifie âge (±5 min) puis signature, en temps constant, sur le corps BRUT reçu. */
export function verifyWebhookSignature(
  rawBody: string,
  signature: string | null | undefined,
  timestamp: string | null | undefined,
  secret: string | null | undefined,
  nowSeconds = Math.floor(Date.now() / 1000)
): SignatureCheck {
  if (!secret || !signature || !timestamp) return { ok: false, reason: "missing" };
  if (!/^\d{1,12}$/.test(timestamp)) return { ok: false, reason: "stale" };
  if (Math.abs(nowSeconds - Number(timestamp)) > WEBHOOK_TOLERANCE_SECONDS) return { ok: false, reason: "stale" };
  const expected = Buffer.from(signWebhook(rawBody, timestamp, secret), "utf8");
  const got = Buffer.from(signature.trim().toLowerCase(), "utf8");
  if (got.length !== expected.length || !timingSafeEqual(got, expected)) return { ok: false, reason: "mismatch" };
  return { ok: true };
}
