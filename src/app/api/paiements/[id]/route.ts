import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, type IdCtx } from "@/lib/route";
import { jsonError } from "@/lib/api";
import { planOf } from "@/lib/entitlements";
import { OFFERS, PLAN_LABEL, isOfferId } from "@/lib/plans";
import { reconcilePayment } from "@/lib/payments/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Statut d'un paiement (page de retour). Revérifie auprès du prestataire si encore en attente. */
export const GET = authed<IdCtx>(async (user, _req, { params }) => {
  let p = await prisma.payment.findFirst({ where: { id: params.id, userId: user.id } });
  if (!p) return jsonError("Paiement introuvable.", 404);
  const fresh = !p.lastCheckedAt || Date.now() - p.lastCheckedAt.getTime() > 4000;
  const recent = Date.now() - p.createdAt.getTime() < 2 * 86400_000;
  if (p.status !== "SUCCEEDED" && fresh && recent) {
    try {
      await reconcilePayment(p);
    } catch (e) {
      console.error("[paiement] vérification impossible :", e instanceof Error ? e.message : "erreur");
    }
    p = (await prisma.payment.findUnique({ where: { id: p.id } }))!;
  }
  const plan = await planOf(user.id);
  return NextResponse.json({
    payment: { id: p.id, status: p.status, offer: p.offer, offerLabel: isOfferId(p.offer) ? OFFERS[p.offer].label : p.offer, amount: p.amount, periodEnd: p.periodEnd, checkoutUrl: p.status === "PENDING" ? p.checkoutUrl : null },
    plan: { plan: plan.plan, label: PLAN_LABEL[plan.plan], expiresAt: plan.expiresAt },
  });
});
