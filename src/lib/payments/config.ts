import "server-only";
import type { ProviderId } from "./types";
import { knownOrigin } from "../site";

/** Clé secrète SasPay (nom demandé : SASPAY_SECRET_KEY ; SASPAY_API_KEY accepté, nom utilisé par la doc). */
export const saspayKey = () => (process.env.SASPAY_SECRET_KEY || process.env.SASPAY_API_KEY || "").trim();
export const saspayWebhookSecret = () => (process.env.SASPAY_WEBHOOK_SECRET || "").trim();
export const saspayBaseUrl = () => (process.env.SASPAY_API_BASE || "https://api.saspay.me/api/v1").replace(/\/+$/, "");

/** Prestataire factice : uniquement en local (jamais sur Vercel), et seulement si demandé explicitement. */
export const mockAllowed = () => process.env.PAYMENTS_PROVIDER === "mock" && !process.env.VERCEL && process.env.PAYMENTS_MOCK_LOCAL === "1";

export function activeProviderId(): ProviderId | null {
  if (process.env.PAYMENTS_ENABLED !== "true") return null;
  if (mockAllowed()) return "mock";
  const key = saspayKey();
  if (/^sk_(test|live)_/.test(key) && saspayWebhookSecret()) return "saspay";
  return null;
}

export const paymentsEnabled = () => activeProviderId() !== null;
export const isTestMode = () => activeProviderId() === "mock" || saspayKey().startsWith("sk_test_");

export function appUrl(req?: Request) {
  // Retour de paiement sur le domaine d'où vient l'utilisateur (cookie de session lié au domaine).
  const sameSite = req ? knownOrigin(req.headers.get("x-forwarded-host") ?? req.headers.get("host")) : null;
  if (sameSite) return sameSite;
  const fromEnv = (process.env.APP_URL || "").replace(/\/+$/, "");
  if (fromEnv) return fromEnv;
  return req ? new URL(req.url).origin : "http://localhost:3000";
}

/** Seul compte autorisé à payer tant que PAYMENTS_PUBLIC !== "true" (phase de test réel). */
export const PAYMENT_TEST_ADMIN_EMAIL = "admin@cvafri.app";
export const paymentsPublic = () => process.env.PAYMENTS_PUBLIC === "true";
export const isPaymentTester = (u: { email: string; role: string } | null | undefined) =>
  !!u && u.role === "ADMIN" && u.email.trim().toLowerCase() === PAYMENT_TEST_ADMIN_EMAIL;
/** Paiement ouvert pour CET utilisateur : public, ou seulement l'admin testeur. */
export const paymentsEnabledFor = (u: { email: string; role: string } | null | undefined) =>
  paymentsEnabled() && (paymentsPublic() || isPaymentTester(u));
