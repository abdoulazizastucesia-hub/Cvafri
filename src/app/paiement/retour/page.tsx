import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requirePageUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PaymentReturn } from "@/components/pricing/PaymentReturn";
import { Logo } from "@/components/ui/Logo";

export const metadata: Metadata = { title: "Paiement — CVafri", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Page de retour : n'active RIEN elle-même ; elle interroge le serveur qui vérifie auprès du prestataire. */
export default async function PaymentReturnPage(props: { searchParams: Promise<{ p?: string }> }) {
  const searchParams = await props.searchParams;
  const user = await requirePageUser();
  const id = searchParams.p ?? "";
  const p = id ? await prisma.payment.findFirst({ where: { id, userId: user.id }, select: { id: true } }) : null;
  if (!p) notFound();
  return (
    <main className="grid min-h-[100dvh] place-items-center bg-[#FAF9FE] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo app /></div>
        <PaymentReturn paymentId={p.id} />
      </div>
    </main>
  );
}
