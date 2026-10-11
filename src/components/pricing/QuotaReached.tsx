import Link from "next/link";
import { ArrowLeft, ArrowRight, Crown } from "lucide-react";
import { FEATURE_COPY, type Feature } from "@/lib/plans";

/** Écran plein affiché à la place d'un éditeur quand la limite gratuite est atteinte. */
export function QuotaReached({ feature, back, backLabel }: { feature: Feature; back: string; backLabel: string }) {
  const c = FEATURE_COPY[feature];
  return (
    <main data-testid="quota-reached" data-feature={feature} className="grid min-h-[70dvh] place-items-center bg-[#FAF9FE] px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-[#E6DDFB] bg-white p-8 text-center shadow-card">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-muted text-primary"><Crown size={26} /></span>
        <h1 className="mt-5 text-2xl font-bold text-ink">{c.title}</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-body">{c.text} Tes documents existants restent accessibles et téléchargeables en PDF.</p>
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <Link href={back} className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line px-5 text-[14px] font-medium text-ink hover:bg-surface"><ArrowLeft size={16} /> {backLabel}</Link>
          <Link href="/tarifs" className="btn-primary h-11 justify-center rounded-xl px-5 text-[15px] font-semibold">Voir les offres <ArrowRight size={16} /></Link>
        </div>
      </div>
    </main>
  );
}
