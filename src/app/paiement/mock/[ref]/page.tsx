import { notFound } from "next/navigation";
import { requirePageUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { activeProviderId } from "@/lib/payments/config";
import { MockCheckout } from "@/components/pricing/MockCheckout";
import { OFFERS, isOfferId } from "@/lib/plans";

export const dynamic = "force-dynamic";

/** Page de paiement FACTICE (local uniquement) — imite la page hébergée SasPay pour les tests. */
export default async function MockCheckoutPage(props: { params: Promise<{ ref: string }> }) {
  const params = await props.params;
  if (activeProviderId() !== "mock") notFound();
  const user = await requirePageUser();
  const p = await prisma.payment.findFirst({ where: { providerRef: params.ref, userId: user.id, provider: "mock" } });
  if (!p) notFound();
  return <MockCheckout reference={params.ref} label={isOfferId(p.offer) ? OFFERS[p.offer].label : p.offer} amount={p.amount} email={user.email} />;
}
