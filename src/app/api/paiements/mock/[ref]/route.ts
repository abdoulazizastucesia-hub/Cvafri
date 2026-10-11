import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, body } from "@/lib/route";
import { jsonError } from "@/lib/api";
import { activeProviderId, appUrl } from "@/lib/payments/config";
import { MOCK_WEBHOOK_SECRET } from "@/lib/payments/mock";
import { signWebhook } from "@/lib/payments/signature";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({ outcome: z.enum(["PAID", "FAILED"]) });

/**
 * LOCAL UNIQUEMENT — simule le paiement sur la page factice puis envoie un webhook signé
 * (même format que SasPay) à notre propre route webhook. 404 partout ailleurs.
 */
export const POST = authed<{ params: { ref: string } }>(async (user, req, { params }) => {
  if (activeProviderId() !== "mock") return jsonError("Introuvable.", 404);
  const b = await body(req, schema);
  if ("error" in b) return b.error;
  const p = await prisma.payment.findFirst({ where: { providerRef: params.ref, userId: user.id, provider: "mock" } });
  if (!p) return jsonError("Session introuvable.", 404);
  const txnId = randomUUID();
  await prisma.payment.update({ where: { id: p.id }, data: { raw: { ...((p.raw ?? {}) as object), mock: { outcome: b.data.outcome, txnId } } } });
  const payload = JSON.stringify({
    event: b.data.outcome === "PAID" ? "transaction.success" : "transaction.failed",
    data: { id: txnId, reference: `MOCK-${txnId.slice(0, 8)}`, type: "PAIEMENT", status: b.data.outcome === "PAID" ? "SUCCESS" : "FAILED", amount: p.amount.toFixed(2), currency: "XOF" },
  });
  const ts = String(Math.floor(Date.now() / 1000));
  const res = await fetch(`${appUrl(req)}/api/paiements/webhook/mock`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Webhook-Event": "mock", "X-Webhook-Timestamp": ts, "X-Webhook-Signature": signWebhook(payload, ts, MOCK_WEBHOOK_SECRET()) },
    body: payload,
  });
  const webhook = await res.json().catch(() => ({}));
  return NextResponse.json({ ok: true, webhookStatus: res.status, webhook, returnUrl: `/paiement/retour?p=${p.id}` });
});
