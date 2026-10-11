import Link from "next/link";
import { Check } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { Magnetic } from "@/components/ui/Magnetic";
import { cn } from "@/lib/cn";

// Stub tarifaire : aucune facturation réelle en V1.
const plans = [
  { name: "Gratuit", price: "0", period: "pour toujours", desc: "Pour démarrer ta recherche.", features: ["1 CV + export PDF", "Score technique ATS", "2 lettres / mois", "Tracker (5 candidatures)"], cta: "Commencer gratuitement" },
  { name: "Pro", price: "2 500", period: "FCFA / mois", desc: "Pour candidater sérieusement.", features: ["CV illimités · 3 modèles", "Scores duals + matching", "Lettres & e-mails illimités", "Tracker illimité + checklist"], cta: "Choisir Pro", featured: true },
  { name: "Premium", price: "5 000", period: "FCFA / mois", desc: "Pour les profils en mobilité.", features: ["Tout Pro", "Mode International avancé", "Pack dossier complet", "Support prioritaire"], cta: "Choisir Premium" },
];

export function Pricing() {
  return (
    <section id="tarifs" className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Tarifs</p>
          <h2 className="mt-4 text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
            Un prix <span className="font-serif font-normal italic text-primary-soft">pensé pour ici.</span>
          </h2>
          <p className="mt-4 text-ink-secondary">Paiement Mobile Money bientôt disponible. Sans engagement.</p>
        </Reveal>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {plans.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.08}>
              <div
                className={cn(
                  "relative flex h-full flex-col rounded-3xl border p-8",
                  p.featured ? "noise overflow-hidden border-primary bg-primary text-white shadow-glow" : "border-line bg-surface"
                )}
              >
                {p.featured && <span className="absolute right-6 top-6 rounded-full bg-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-wider">Populaire</span>}
                <h3 className="text-lg font-bold">{p.name}</h3>
                <p className={cn("mt-1 text-sm", p.featured ? "text-white/70" : "text-ink-secondary")}>{p.desc}</p>
                <p className="mt-6 flex items-baseline gap-2">
                  <span className="font-mono text-5xl font-semibold tracking-tight">{p.price}</span>
                  <span className={cn("text-sm", p.featured ? "text-white/70" : "text-ink-secondary")}>{p.period}</span>
                </p>
                <ul className="mt-8 flex-1 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <span className={cn("grid h-5 w-5 place-items-center rounded-full", p.featured ? "bg-white/20" : "bg-primary-muted text-primary")}>
                        <Check size={12} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Magnetic className="mt-8 flex">
                  <Link
                    href="/inscription"
                    className={cn("w-full", p.featured ? "focus-ring inline-flex items-center justify-center rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-primary hover:bg-primary-muted" : "btn-ghost")}
                  >
                    {p.cta}
                  </Link>
                </Magnetic>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
