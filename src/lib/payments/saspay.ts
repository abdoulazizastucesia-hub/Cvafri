import "server-only";
import { saspayBaseUrl, saspayKey, saspayWebhookSecret } from "./config";
import { verifyWebhookSignature } from "./signature";
import type { PaymentProvider, ProviderStatus } from "./types";

class SasPayError extends Error {}

/** Les réponses SasPay peuvent être enveloppées ({ success, data }) ou nues : on gère les deux. */
const unwrap = (j: unknown): Record<string, unknown> => {
  const o = (j ?? {}) as Record<string, unknown>;
  return (o.data && typeof o.data === "object" ? o.data : o) as Record<string, unknown>;
};

async function call(path: string, init?: RequestInit) {
  const res = await fetch(`${saspayBaseUrl()}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${saspayKey()}`, "Content-Type": "application/json", Accept: "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const text = await res.text();
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* corps non JSON */
  }
  // Jamais de clé ni de corps complet dans les logs : seulement le statut HTTP et le code d'erreur.
  if (!res.ok) throw new SasPayError(`SasPay ${path.split("/")[1]} HTTP ${res.status} ${String((json as { code?: string })?.code ?? "")}`.trim());
  return unwrap(json);
}

const str = (v: unknown) => (typeof v === "string" && v ? v : null);
const num = (v: unknown) => (v == null || v === "" ? null : Number(v));

export const saspayProvider: PaymentProvider = {
  id: "saspay",

  async createCheckout(i) {
    const d = await call("/checkout-sessions/", {
      method: "POST",
      body: JSON.stringify({
        amount: i.amount.toFixed(2),
        currency: i.currency,
        customer_email: i.customerEmail,
        customer_name: i.customerName.slice(0, 100),
        description: i.description,
        return_url: i.returnUrl,
        metadata: i.metadata,
        // Frais SasPay ajoutés au montant payé par le client (choix produit : à la charge du client).
        fee_charge_mode: "ADD_ON",
      }),
    });
    const id = str(d.id);
    const url = str(d.checkout_url);
    if (!id || !url || !/^https:\/\//.test(url)) throw new SasPayError("SasPay checkout: réponse incomplète");
    return { providerRef: id, checkoutUrl: url };
  },

  async fetchStatus(sessionId): Promise<ProviderStatus> {
    const s = await call(`/checkout-sessions/${encodeURIComponent(sessionId)}/status/`);
    const sessionStatus = String(s.status ?? "").toUpperCase();
    const txnId = str(s.transaction_id);
    if (!txnId) {
      if (sessionStatus === "EXPIRED" || sessionStatus === "CANCELLED") return { status: "FAILED", txnId: null, amount: null, currency: null, detail: sessionStatus };
      return { status: "PENDING", txnId: null, amount: null, currency: null, detail: sessionStatus };
    }
    // Double vérification : la transaction elle-même, revérifiée côté passerelle par SasPay.
    const v = await call(`/payments/${encodeURIComponent(txnId)}/verify/`);
    const t = String(v.status ?? "").toUpperCase();
    const amount = num(v.requested_amount);
    const currency = str(v.currency);
    if (t === "SUCCESS") return { status: "SUCCEEDED", txnId, amount, currency, detail: sessionStatus };
    if (t === "FAILED" || t === "CANCELLED") return { status: "FAILED", txnId, amount, currency, detail: t };
    return { status: "PENDING", txnId, amount, currency, detail: t };
  },

  parseWebhook(rawBody, headers) {
    const check = verifyWebhookSignature(rawBody, headers.get("x-webhook-signature"), headers.get("x-webhook-timestamp"), saspayWebhookSecret());
    if (!check.ok) return { ok: false, reason: check.reason };
    let j: { event?: unknown; data?: Record<string, unknown> };
    try {
      j = JSON.parse(rawBody);
    } catch {
      return { ok: false, reason: "json" };
    }
    const event = String(j.event ?? headers.get("x-webhook-event") ?? "");
    return { ok: true, event: { event, txnId: str(j.data?.id), status: str(j.data?.status) } };
  },
};
