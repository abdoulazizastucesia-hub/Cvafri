import type { Metadata } from "next";
import Link from "next/link";
import { Check, ChevronDown, Minus } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { PricingPlans } from "@/components/pricing/PricingPlans";
import { getCurrentUser } from "@/lib/auth";
import { planOf } from "@/lib/entitlements";
import { paymentsEnabledFor } from "@/lib/payments/config";
import { PLAN_LABEL, isOfferId } from "@/lib/plans";

import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Tarifs — CVafri",
  description: "Gratuit, Pass Candidature 7 jours, Pro et Premium : des offres en FCFA pensées pour les candidats d'Afrique francophone.",
  path: "/tarifs",
});
export const dynamic = "force-dynamic";

const ROWS: { label: string; v: [string | boolean, string | boolean, string | boolean, string | boolean] }[] = [
  { label: "CV", v: ["1", "Illimités", "Illimités", "Illimités"] },
  { label: "Export PDF", v: [true, true, true, true] },
  { label: "Export Word (.docx)", v: [false, true, true, true] },
  { label: "Couleurs personnalisées", v: [false, true, true, true] },
  { label: "Scores ATS (technique + matching)", v: ["1 / mois", "Illimités", "Illimités", "Illimités"] },
  { label: "Lettres de motivation", v: ["1", "Illimitées", "Illimitées", "Illimitées"] },
  { label: "Mails de candidature", v: [false, "Illimités", "Illimités", "Illimités"] },
  { label: "Adapter son CV à une offre", v: [false, true, true, true] },
  { label: "Tracker de candidatures", v: [false, true, true, true] },
  { label: "Checklist dossier", v: [false, true, true, true] },
  { label: "Scanner d'offre (photo, PDF, texte)", v: [false, false, false, true] },
  { label: "Futures fonctions IA", v: [false, false, false, "À venir"] },
  { label: "Support prioritaire", v: [false, false, false, true] },
  { label: "Durée", v: ["Pour toujours", "7 jours", "1 mois ou 1 an", "1 mois ou 1 an"] },
];

const FAQ = [
  { q: "Le Pass Candidature se renouvelle-t-il ?", a: "Non. C'est un paiement unique de 2 000 FCFA : tout est débloqué pendant 7 jours, puis ton compte repasse en Gratuit." },
  { q: "Que deviennent mes documents si mon offre expire ?", a: "Ils restent dans ton espace : tu peux toujours les consulter et les télécharger en PDF. Seules les nouvelles créations au-delà des limites gratuites sont bloquées." },
  { q: "Comment payer ?", a: "Par Mobile Money ou carte, sur la page de paiement sécurisée de notre partenaire SasPay. Ton offre est activée dès que le paiement est confirmé." },
  { q: "Pro ou Premium se renouvellent-ils automatiquement ?", a: "Non : chaque paiement couvre une période (1 mois, ou 1 an en annuel avec −30 % pour Pro et Premium). Tu prolonges quand tu veux ; le temps restant est conservé." },
];

export default async function TarifsPage({ searchParams }: { searchParams: Promise<{ offre?: string }> }) {
  const { offre } = await searchParams;
  const initialOffer = offre && isOfferId(offre) ? offre : null;
  const user = await getCurrentUser();
  const plan = user ? await planOf(user.id) : null;
  const account = user && plan ? { loggedIn: true, plan: plan.plan, isAdmin: user.role === "ADMIN" } : null;
  return (
    <>
      <Navbar loggedIn={!!user} />
      <main className="bg-[#FAF9FE] pb-20 pt-24 sm:pb-24 sm:pt-32 md:pt-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Tarifs</p>
            <h1 className="mt-4 text-[clamp(30px,8.6vw,36px)] font-extrabold leading-tight sm:text-4xl tracking-[-0.03em] sm:text-5xl">Choisis l&apos;offre qui suit <span className="font-serif font-normal italic text-primary-soft">ton rythme.</span></h1>
            <p className="mt-4 text-[16px] text-ink-secondary">Prix en FCFA, sans engagement. Commence gratuitement, débloque tout pour une candidature urgente, ou passe à Pro.</p>
            {user && plan && (
              <p data-testid="tarifs-current" className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-2xl sm:rounded-full border border-[#E6DDFB] bg-white px-4 py-1.5 text-[13.5px] text-ink-body">
                Ton offre actuelle : <b className="text-primary">{PLAN_LABEL[plan.plan]}</b>
                {plan.expiresAt && <span>· jusqu&apos;au {plan.expiresAt.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span>}
                <Link href="/dashboard/abonnement" className="inline-flex min-h-[44px] items-center font-semibold text-primary hover:underline sm:min-h-0">Gérer</Link>
              </p>
            )}
          </div>
          <div id="offres" className="mt-10 scroll-mt-24">
            <PricingPlans variant="tarifs" account={account} paymentsEnabled={paymentsEnabledFor(user)} initialOffer={initialOffer} />
          </div>

          <section aria-labelledby="compare" className="mx-auto mt-14 max-w-5xl sm:mt-20">
            <h2 id="compare" className="text-center text-2xl font-bold text-ink">Comparatif détaillé</h2>
            <ul data-testid="compare-cards" className="mt-6 space-y-2.5 md:hidden">
              {ROWS.map((r) => (
                <li key={r.label} className="rounded-2xl border border-line bg-white p-4">
                  <p className="text-[15px] font-semibold text-ink">{r.label}</p>
                  <dl className="mt-3 grid grid-cols-4 gap-1.5 text-center">
                    {["Gratuit", "Pass", "Pro", "Premium"].map((h, i) => {
                      const v = r.v[i];
                      return (
                        <div key={h} className={`rounded-xl px-1 py-2 ${h === "Pro" ? "bg-primary-muted" : "bg-surface"}`}>
                          <dt className={`text-[12px] font-semibold ${h === "Pro" ? "text-primary" : "text-ink-secondary"}`}>{h}</dt>
                          <dd className="mt-1 flex min-h-[20px] items-center justify-center text-[13px] font-medium leading-tight text-ink">
                            {v === true ? <Check size={18} className="text-success-text" aria-label="Inclus" /> : v === false ? <Minus size={18} className="text-ink-secondary/50" aria-label="Non inclus" /> : v}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </li>
              ))}
            </ul>
            <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-line bg-white md:block">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-surface text-[13px] text-ink-secondary">
                    <th className="px-4 py-3 font-semibold">Fonction</th>
                    {["Gratuit", "Pass 7 jours", "Pro", "Premium"].map((h) => <th key={h} className={`px-4 py-3 text-center font-semibold ${h === "Pro" ? "text-primary" : ""}`}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((r) => (
                    <tr key={r.label} className="border-b border-line/70 last:border-0">
                      <td className="px-4 py-3 font-medium text-ink">{r.label}</td>
                      {r.v.map((v, i) => (
                        <td key={i} className="px-4 py-3 text-center text-ink-body">
                          {v === true ? <Check size={17} className="mx-auto text-success-text" aria-label="Inclus" /> : v === false ? <Minus size={17} className="mx-auto text-ink-secondary/50" aria-label="Non inclus" /> : v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="faq" className="mx-auto mt-16 max-w-3xl">
            <h2 id="faq" className="text-center text-2xl font-bold text-ink">Questions fréquentes</h2>
            <div className="mt-6 space-y-3">
              {FAQ.map((f) => (
                <details key={f.q} className="group rounded-2xl border border-line bg-white px-5 py-2">
                  <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 text-[16px] font-semibold text-ink marker:hidden [&::-webkit-details-marker]:hidden">{f.q}<ChevronDown size={18} className="shrink-0 text-primary transition-transform group-open:rotate-180" /></summary>
                  <p className="pb-3 text-[15px] leading-relaxed text-ink-body sm:text-sm">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
