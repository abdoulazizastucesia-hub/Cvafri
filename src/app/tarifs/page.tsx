import type { Metadata } from "next";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { PricingPlans } from "@/components/pricing/PricingPlans";
import { getCurrentUser } from "@/lib/auth";
import { planOf } from "@/lib/entitlements";
import { paymentsEnabled } from "@/lib/payments/config";
import { PLAN_LABEL } from "@/lib/plans";

export const metadata: Metadata = { title: "Tarifs — CVafri", description: "Gratuit, Pass Candidature 7 jours, Pro et Premium : des offres en FCFA pensées pour les candidats d'Afrique francophone." };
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
  { label: "Futures fonctions IA", v: [false, false, false, "À venir"] },
  { label: "Support prioritaire", v: [false, false, false, true] },
  { label: "Durée", v: ["Pour toujours", "7 jours", "1 mois", "1 mois ou 1 an"] },
];

const FAQ = [
  { q: "Le Pass Candidature se renouvelle-t-il ?", a: "Non. C'est un paiement unique de 2 000 FCFA : tout est débloqué pendant 7 jours, puis ton compte repasse en Gratuit." },
  { q: "Que deviennent mes documents si mon offre expire ?", a: "Ils restent dans ton espace : tu peux toujours les consulter et les télécharger en PDF. Seules les nouvelles créations au-delà des limites gratuites sont bloquées." },
  { q: "Comment payer ?", a: "Par Mobile Money ou carte, sur la page de paiement sécurisée de notre partenaire SasPay. Ton offre est activée dès que le paiement est confirmé." },
  { q: "Pro ou Premium se renouvellent-ils automatiquement ?", a: "Non : chaque paiement couvre une période (1 mois, ou 1 an pour Premium annuel). Tu prolonges quand tu veux ; le temps restant est conservé." },
];

export default async function TarifsPage() {
  const user = await getCurrentUser();
  const plan = user ? await planOf(user.id) : null;
  const account = user && plan ? { loggedIn: true, plan: plan.plan, isAdmin: user.role === "ADMIN" } : null;
  return (
    <>
      <Navbar loggedIn={!!user} />
      <main className="bg-[#FAF9FE] pb-24 pt-32 md:pt-40">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Tarifs</p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">Choisis l&apos;offre qui suit <span className="font-serif font-normal italic text-primary-soft">ton rythme.</span></h1>
            <p className="mt-4 text-ink-secondary">Prix en FCFA, sans engagement. Commence gratuitement, débloque tout pour une candidature urgente, ou passe à Pro.</p>
            {user && plan && (
              <p data-testid="tarifs-current" className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#E6DDFB] bg-white px-4 py-1.5 text-[13.5px] text-ink-body">
                Ton offre actuelle : <b className="text-primary">{PLAN_LABEL[plan.plan]}</b>
                {plan.expiresAt && <span>· jusqu&apos;au {plan.expiresAt.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span>}
                <Link href="/dashboard/abonnement" className="font-semibold text-primary hover:underline">Gérer</Link>
              </p>
            )}
          </div>
          <div className="mt-10">
            <PricingPlans variant="tarifs" account={account} paymentsEnabled={paymentsEnabled()} />
          </div>

          <section aria-labelledby="compare" className="mx-auto mt-20 max-w-5xl">
            <h2 id="compare" className="text-center text-2xl font-bold text-ink">Comparatif détaillé</h2>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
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
                <details key={f.q} className="group rounded-2xl border border-line bg-white p-5">
                  <summary className="cursor-pointer list-none font-semibold text-ink marker:hidden">{f.q}</summary>
                  <p className="mt-2 text-sm leading-relaxed text-ink-body">{f.a}</p>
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
