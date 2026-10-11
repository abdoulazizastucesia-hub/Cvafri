import "server-only";
import { randomUUID } from "node:crypto";
import { prisma } from "../db";
import { verifyWebhookSignature } from "./signature";
import type { PaymentProvider, ProviderStatus } from "./types";

// Prestataire FACTICE — uniquement en local (voir mockAllowed). Reproduit le protocole SasPay :
// page hébergée, webhook signé (même schéma HMAC), statut vérifiable côté serveur.
export const MOCK_WEBHOOK_SECRET = () => process.env.SASPAY_WEBHOOK_SECRET || "mock_whsec_local_only";

export type MockState = { outcome?: "PAID" | "FAILED"; txnId?: string };

export const mockProvider: PaymentProvider = {
  id: "mock",
  async createCheckout(i) {
    const ref = `mock_cs_${randomUUID()}`;
    return { providerRef: ref, checkoutUrl: `${i.appUrl}/paiement/mock/${ref}` };
  },
  async fetchStatus(ref): Promise<ProviderStatus> {
    const p = await prisma.payment.findUnique({ where: { providerRef: ref }, select: { raw: true, amount: true } });
    const m = ((p?.raw as Record<string, unknown> | null)?.mock ?? {}) as MockState;
    if (m.outcome === "PAID") return { status: "SUCCEEDED", txnId: m.txnId ?? null, amount: p!.amount, currency: "XOF" };
    if (m.outcome === "FAILED") return { status: "FAILED", txnId: m.txnId ?? null, amount: p!.amount, currency: "XOF" };
    return { status: "PENDING", txnId: null, amount: null, currency: null };
  },
  parseWebhook(rawBody, headers) {
    const check = verifyWebhookSignature(rawBody, headers.get("x-webhook-signature"), headers.get("x-webhook-timestamp"), MOCK_WEBHOOK_SECRET());
    if (!check.ok) return { ok: false, reason: check.reason };
    const j = JSON.parse(rawBody) as { event?: string; data?: { id?: string; status?: string } };
    return { ok: true, event: { event: String(j.event ?? ""), txnId: j.data?.id ?? null, status: j.data?.status ?? null } };
  },
};
