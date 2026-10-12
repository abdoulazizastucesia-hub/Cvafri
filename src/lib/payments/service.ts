import "server-only";
import type { Payment, Prisma } from "@prisma/client";
import { prisma } from "../db";
import { canBuy, effectivePlan, nextPeriod } from "../entitlements-core";
import { OFFERS, PLAN_RANK, addDuration, isOfferId, type OfferId } from "../plans";
import { activeProviderId, isPaymentTester, paymentsPublic } from "./config";
import { mockProvider } from "./mock";
import { saspayProvider } from "./saspay";
import type { PaymentProvider, ProviderId, ProviderStatus } from "./types";

export function providerById(id: string): PaymentProvider | null {
  if (id === "saspay") return saspayProvider;
  if (id === "mock") return activeProviderId() === "mock" ? mockProvider : null; // jamais hors local
  return null;
}
export const activeProvider = () => {
  const id = activeProviderId();
  return id ? providerById(id) : null;
};

type CheckoutResult = { ok: true; paymentId: string; checkoutUrl: string } | { ok: false; status: number; error: string };

export async function startCheckout(user: { id: string; name: string; email: string }, offerId: OfferId, urls: { appUrl: string }): Promise<CheckoutResult> {
  const provider = activeProvider();
  if (!provider) return { ok: false, status: 503, error: "Paiement bientôt disponible." };
  const offer = OFFERS[offerId];
  const u = await prisma.user.findUnique({ where: { id: user.id }, select: { plan: true, planExpiresAt: true, role: true, email: true } });
  if (!u) return { ok: false, status: 401, error: "Non authentifié." };
  const tester = isPaymentTester(u);
  // Phase de test : seul l'admin testeur peut payer ; le public voit « bientôt disponible ».
  if (!paymentsPublic() && !tester) return { ok: false, status: 503, error: "Paiement bientôt disponible." };
  if (offer.adminOnly && !tester) return { ok: false, status: 400, error: "Offre inconnue." };
  const cur = effectivePlan({ plan: u.plan, planExpiresAt: u.planExpiresAt, role: u.role === "ADMIN" ? "ADMIN" : "USER" });
  if (offer.adminOnly) {
    // offre de test : pas de contrôle de plan (l'admin est déjà Premium, son plan n'est pas modifié à l'activation)
  } else if (u.role === "ADMIN") return { ok: false, status: 409, error: "Le compte administrateur est déjà Premium." };
  else if (!canBuy(cur.plan, offer.plan)) return { ok: false, status: 409, error: "Tu as déjà une offre supérieure active." };
  const recent = await prisma.payment.count({ where: { userId: user.id, createdAt: { gte: new Date(Date.now() - 3600_000) } } });
  if (recent >= 10) return { ok: false, status: 429, error: "Trop de tentatives de paiement. Réessaie dans une heure." };

  const payment = await prisma.payment.create({
    data: { userId: user.id, provider: provider.id, offer: offer.id, plan: offer.plan, amount: offer.amount, currency: "XOF" },
    select: { id: true },
  });
  try {
    const { providerRef, checkoutUrl } = await provider.createCheckout({
      paymentId: payment.id,
      amount: offer.amount,
      currency: "XOF",
      description: offer.label,
      customerEmail: user.email,
      customerName: user.name,
      appUrl: urls.appUrl,
      returnUrl: `${urls.appUrl}/paiement/retour?p=${payment.id}`,
      metadata: { payment_id: payment.id, user_id: user.id, offer: offer.id },
    });
    await prisma.payment.update({ where: { id: payment.id }, data: { providerRef, checkoutUrl } });
    return { ok: true, paymentId: payment.id, checkoutUrl };
  } catch (e) {
    console.error("[paiement] création du checkout impossible :", e instanceof Error ? e.message : "erreur");
    await prisma.payment.update({ where: { id: payment.id }, data: { status: "FAILED", raw: { error: "checkout_create_failed" } } });
    return { ok: false, status: 502, error: "Le service de paiement ne répond pas. Réessaie dans un instant." };
  }
}

const merge = (raw: Prisma.JsonValue, patch: Record<string, unknown>) => ({ ...((raw ?? {}) as Record<string, unknown>), ...patch }) as Prisma.InputJsonObject;

/**
 * Active l'offre d'un paiement confirmé — exactement une fois.
 * La transition PENDING|FAILED -> SUCCEEDED est atomique (updateMany conditionnel) sous verrou utilisateur.
 */
export async function activatePayment(paymentId: string, txnId: string | null, now = new Date()): Promise<"activated" | "already"> {
  return prisma.$transaction(async (tx) => {
    const p = await tx.payment.findUnique({ where: { id: paymentId } });
    if (!p || !p.userId) return "already";
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${"plan:" + p.userId}))::text AS l`;
    const claimed = await tx.payment.updateMany({
      where: { id: paymentId, status: { in: ["PENDING", "FAILED"] } },
      data: { status: "SUCCEEDED", providerTxnId: txnId ?? undefined },
    });
    if (claimed.count === 0) return "already";
    const u = await tx.user.findUnique({ where: { id: p.userId }, select: { plan: true, planExpiresAt: true, role: true } });
    if (!u) return "already";
    const offer = isOfferId(p.offer) ? OFFERS[p.offer] : null;
    if (!offer) throw new Error("offre inconnue");
    const cur = effectivePlan({ plan: u.plan, planExpiresAt: u.planExpiresAt, role: u.role === "ADMIN" ? "ADMIN" : "USER" }, now);
    const { start, end } = nextPeriod(cur, offer.plan, (from) => addDuration(from, offer.duration), now);
    // Offre supérieure déjà active (cas rare de course) : on garde la meilleure offre et la date la plus lointaine.
    const keepHigher = PLAN_RANK[cur.plan] > PLAN_RANK[offer.plan];
    const plan = keepHigher ? cur.plan : offer.plan;
    const expires = keepHigher && cur.expiresAt && cur.expiresAt > end ? cur.expiresAt : end;
    if (u.role !== "ADMIN") await tx.user.update({ where: { id: p.userId }, data: { plan, planExpiresAt: expires } });
    await tx.payment.update({ where: { id: paymentId }, data: { periodStart: start, periodEnd: end } });
    return "activated";
  });
}

/** Vérifie un paiement auprès du prestataire (serveur à serveur) et applique le résultat. */
export async function reconcilePayment(p: Payment, known?: ProviderStatus): Promise<Payment["status"]> {
  if (p.status === "SUCCEEDED" || !p.providerRef) return p.status;
  const provider = providerById(p.provider);
  if (!provider) return p.status;
  const st = known ?? (await provider.fetchStatus(p.providerRef));
  const patch: Record<string, unknown> = { lastStatus: st.status, lastDetail: st.detail ?? null };
  if (st.status === "SUCCEEDED") {
    // Contrôle du montant et de la devise : on n'active que si c'est bien le prix de l'offre.
    if (st.amount !== p.amount || (st.currency ?? "XOF") !== p.currency) {
      console.error("[paiement] montant/devise inattendus pour", p.id);
      await prisma.payment.update({ where: { id: p.id }, data: { status: "FAILED", lastCheckedAt: new Date(), raw: merge(p.raw, { ...patch, error: "amount_mismatch" }) } });
      return "FAILED";
    }
    await prisma.payment.update({ where: { id: p.id }, data: { lastCheckedAt: new Date(), raw: merge(p.raw, patch) } });
    await activatePayment(p.id, st.txnId);
    return "SUCCEEDED";
  }
  if (st.status === "FAILED") {
    await prisma.payment.updateMany({ where: { id: p.id, status: "PENDING" }, data: { status: "FAILED", lastCheckedAt: new Date(), raw: merge(p.raw, patch) } });
    return "FAILED";
  }
  await prisma.payment.update({ where: { id: p.id }, data: { lastCheckedAt: new Date(), raw: merge(p.raw, patch) } });
  return "PENDING";
}

/**
 * Traitement d'un webhook déjà authentifié. Le corps du webhook ne suffit jamais :
 * on retrouve notre paiement puis on revérifie le statut auprès du prestataire.
 */
export async function handleWebhookEvent(providerId: ProviderId, ev: { event: string; txnId: string | null }) {
  if (!/^transaction\.(success|failed|cancelled)$/.test(ev.event) || !ev.txnId) return { handled: false };
  const provider = providerById(providerId);
  if (!provider) return { handled: false };
  // 1) déjà rattaché à cette transaction ?
  let target = await prisma.payment.findUnique({ where: { providerTxnId: ev.txnId } });
  let known: ProviderStatus | undefined;
  if (!target) {
    // 2) le webhook ne porte pas l'id de session : on interroge nos sessions récentes non confirmées.
    const candidates = await prisma.payment.findMany({
      where: { provider: providerId, status: { in: ["PENDING", "FAILED"] }, providerRef: { not: null }, createdAt: { gte: new Date(Date.now() - 3 * 86400_000) } },
      orderBy: { createdAt: "desc" },
      take: 25,
    });
    for (let i = 0; i < candidates.length && !target; i += 5) {
      const batch = candidates.slice(i, i + 5);
      const res = await Promise.all(batch.map((c) => provider.fetchStatus(c.providerRef!).catch(() => null)));
      res.forEach((st, k) => {
        if (!target && st?.txnId === ev.txnId) {
          target = batch[k];
          known = st;
        }
      });
    }
  }
  if (!target) return { handled: false };
  const status = await reconcilePayment(target, known);
  return { handled: true, status };
}
