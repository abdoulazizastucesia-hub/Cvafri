"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Loader2, Lock, Sparkles } from "lucide-react";
import { OFFERS, PLAN_RANK, PREMIUM_ANNUAL_SAVING, PRICING_CARDS, formatFcfa, type OfferId, type PlanId } from "@/lib/plans";
import { cn } from "@/lib/cn";

export type PricingAccount = { loggedIn: boolean; plan: PlanId; isAdmin?: boolean } | null;

type Props = {
  /** landing : CTA vers inscription / tarifs ; tarifs : boutons de paiement. */
  variant: "landing" | "tarifs";
  account?: PricingAccount;
  paymentsEnabled?: boolean;
};

const offerFor = (plan: PlanId, annual: boolean): OfferId | null =>
  plan === "PASS" ? "pass-7j" : plan === "PRO" ? "pro-mensuel" : plan === "PREMIUM" ? (annual ? "premium-annuel" : "premium-mensuel") : null;

export function PricingPlans({ variant, account = null, paymentsEnabled = false }: Props) {
  const [annual, setAnnual] = useState(false);
  const [busy, setBusy] = useState<OfferId | null>(null);
  const [err, setErr] = useState("");

  const pay = async (offer: OfferId) => {
    setBusy(offer);
    setErr("");
    try {
      const res = await fetch("/api/paiements/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ offer }) });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.checkoutUrl) return window.location.assign(j.checkoutUrl);
      setErr(j.error ?? "Paiement impossible pour le moment.");
    } catch {
      setErr("Connexion impossible. Vérifie ton réseau et réessaie.");
    }
    setBusy(null);
  };

  return (
    <div>
      <div className="flex flex-col items-center gap-2">
        <div role="group" aria-label="Période de facturation Premium" className="inline-flex rounded-full border border-line bg-white p-1 shadow-[0_2px_8px_rgba(15,18,56,0.05)]">
          {[false, true].map((a) => (
            <button
              key={String(a)}
              type="button"
              aria-pressed={annual === a}
              data-testid={a ? "billing-annual" : "billing-monthly"}
              onClick={() => setAnnual(a)}
              className={cn("focus-ring h-9 rounded-full px-4 text-[13.5px] font-semibold transition-colors", annual === a ? "bg-primary text-white" : "text-ink-secondary hover:text-ink")}
            >
              {a ? "Annuel" : "Mensuel"}
            </button>
          ))}
        </div>
        <p className="text-[12.5px] text-ink-secondary">
          L&apos;annuel concerne Premium : <b className="text-success-text">{formatFcfa(PREMIUM_ANNUAL_SAVING.amount)} FCFA économisés (−{PREMIUM_ANNUAL_SAVING.percent} %)</b>
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {PRICING_CARDS.map((card) => {
          const featured = card.plan === "PRO";
          const offerId = offerFor(card.plan, annual);
          const offer = offerId ? OFFERS[offerId] : null;
          const price = offer ? formatFcfa(offer.amount) : "0";
          const period = card.plan === "FREE" ? "FCFA · pour toujours" : card.plan === "PASS" ? "FCFA · 7 jours" : `FCFA ${offer!.recurringLabel}`;
          const current = account?.loggedIn && account.plan === card.plan;
          const lower = account?.loggedIn && PLAN_RANK[card.plan] < PLAN_RANK[account.plan];
          return (
            <div
              key={card.plan}
              data-testid={`plan-${card.plan}`}
              className={cn(
                "relative flex h-full flex-col rounded-3xl border p-7",
                featured ? "noise overflow-hidden border-primary bg-primary text-white shadow-glow" : "border-line bg-surface"
              )}
            >
              {featured && <span data-testid="badge-popular" className="absolute right-5 top-5 rounded-full bg-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-wider">Le plus choisi</span>}
              <h3 className="text-lg font-bold">{card.name}</h3>
              <p className={cn("mt-1 min-h-[40px] text-sm", featured ? "text-white/75" : "text-ink-secondary")}>{card.desc}</p>
              <p className="mt-5 flex flex-wrap items-baseline gap-x-2">
                <span data-testid={`price-${card.plan}`} className="font-mono text-[42px] font-semibold leading-none tracking-tight">{price}</span>
                <span className={cn("text-sm", featured ? "text-white/75" : "text-ink-secondary")}>{period}</span>
              </p>
              {card.plan === "PREMIUM" && (
                <p data-testid="premium-saving" className="mt-2 h-5 text-[12.5px] font-semibold text-success-text">
                  {annual ? `Soit ${formatFcfa(Math.round(OFFERS["premium-annuel"].amount / 12))} FCFA / mois · −${PREMIUM_ANNUAL_SAVING.percent} %` : `${formatFcfa(OFFERS["premium-annuel"].amount)} FCFA / an en annuel`}
                </p>
              )}
              {card.plan === "PASS" && <p className={cn("mt-2 h-5 text-[12.5px]", "text-ink-secondary")}>Sans abonnement, sans renouvellement</p>}
              {card.plan !== "PREMIUM" && card.plan !== "PASS" && <p className="mt-2 h-5" />}
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {card.features.map((f) => {
                  const soon = f.includes("(à venir)");
                  return (
                    <li key={f} className="flex items-start gap-3">
                      <span className={cn("mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full", featured ? "bg-white/20" : "bg-primary-muted text-primary")}>
                        {soon ? <Sparkles size={11} /> : <Check size={12} />}
                      </span>
                      <span>
                        {f.replace(" (à venir)", "")}
                        {soon && <span className="ml-1.5 rounded-full bg-warning-bg px-1.5 py-[1px] text-[10.5px] font-semibold text-warning-text">à venir</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-7">
                <Cta
                  variant={variant}
                  plan={card.plan}
                  featured={featured}
                  account={account}
                  current={!!current}
                  lower={!!lower}
                  offerId={offerId}
                  paymentsEnabled={paymentsEnabled}
                  busy={busy === offerId}
                  onPay={pay}
                />
              </div>
            </div>
          );
        })}
      </div>
      {err && <p role="alert" data-testid="pricing-error" className="mt-5 text-center text-sm font-medium text-danger">{err}</p>}
      <p className="mt-6 text-center text-[12.5px] text-ink-secondary">Prix en FCFA (XOF), TTC. Paiement Mobile Money et carte via SasPay. Le Pass et les mois achetés ne se renouvellent pas automatiquement.</p>
    </div>
  );
}

function Cta(p: {
  variant: Props["variant"];
  plan: PlanId;
  featured: boolean;
  account: PricingAccount;
  current: boolean;
  lower: boolean;
  offerId: OfferId | null;
  paymentsEnabled: boolean;
  busy: boolean;
  onPay: (o: OfferId) => void;
}) {
  const base = p.featured
    ? "focus-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 text-sm font-semibold text-primary hover:bg-primary-muted disabled:cursor-not-allowed disabled:opacity-70"
    : "btn-ghost h-12 w-full justify-center gap-2 px-3 text-center disabled:cursor-not-allowed disabled:opacity-60";
  const testid = `cta-${p.plan}`;
  if (p.plan === "FREE") {
    if (p.account?.loggedIn) return <span data-testid={testid} className={cn(base, "pointer-events-none")}>{p.current ? "Ton offre actuelle" : "Inclus"}</span>;
    return <Link data-testid={testid} href="/inscription" className={cn(base, "whitespace-nowrap")}>Commencer gratuitement</Link>;
  }
  if (p.variant === "landing" || !p.account?.loggedIn) {
    return <Link data-testid={testid} href={p.variant === "landing" ? "/tarifs" : `/inscription`} className={base}>{p.variant === "landing" ? `Choisir ${p.plan === "PASS" ? "le Pass" : p.plan === "PRO" ? "Pro" : "Premium"}` : "Créer mon compte"}</Link>;
  }
  if (p.account.isAdmin) return <span data-testid={testid} className={cn(base, "pointer-events-none")}>Inclus (administrateur)</span>;
  if (p.lower) return <span data-testid={testid} className={cn(base, "pointer-events-none opacity-60")}>Inclus dans ton offre</span>;
  if (!p.paymentsEnabled || !p.offerId) {
    return (
      <button data-testid={testid} type="button" disabled className={cn(base, "text-[13px] leading-tight")} title="Le paiement en ligne arrive très bientôt.">
        <Lock size={14} className="shrink-0" /> Paiement bientôt disponible
      </button>
    );
  }
  const amount = formatFcfa(OFFERS[p.offerId].amount);
  return (
    <button data-testid={testid} type="button" disabled={p.busy} onClick={() => p.onPay(p.offerId!)} className={base}>
      {p.busy && <Loader2 size={16} className="animate-spin" />}
      {p.current ? `Prolonger · ${amount} FCFA` : `Payer ${amount} FCFA`}
    </button>
  );
}
