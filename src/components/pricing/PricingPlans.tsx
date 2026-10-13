"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Lock, Sparkles } from "lucide-react";
import { ANNUAL_DISCOUNT_PERCENT, OFFERS, PLAN_RANK, PRICING_CARDS, annualInfo, formatFcfa, type OfferId, type PlanId } from "@/lib/plans";
import { cn } from "@/lib/cn";

export type PricingAccount = { loggedIn: boolean; plan: PlanId; isAdmin?: boolean } | null;

type Props = {
  /** landing : CTA vers inscription / tarifs ; tarifs : boutons de paiement. */
  variant: "landing" | "tarifs";
  account?: PricingAccount;
  paymentsEnabled?: boolean;
  /** Offre à mettre en avant (ex. lien « Renouveler ») : bascule mensuel/annuel et centre la carte. */
  initialOffer?: OfferId | null;
};

const offerFor = (plan: PlanId, annual: boolean): OfferId | null =>
  plan === "PASS" ? "pass-7j" : plan === "PRO" ? (annual ? "pro-annuel" : "pro-mensuel") : plan === "PREMIUM" ? (annual ? "premium-annuel" : "premium-mensuel") : null;

export function PricingPlans({ variant, account = null, paymentsEnabled = false, initialOffer = null }: Props) {
  const [annual, setAnnual] = useState(!!initialOffer && initialOffer.endsWith("-annuel"));
  const focusPlan: PlanId = initialOffer ? OFFERS[initialOffer].plan : "PRO";
  const [busy, setBusy] = useState<OfferId | null>(null);
  const [err, setErr] = useState("");
  const [cgv, setCgv] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(2);
  // En annuel, le Pass (7 jours) n'a pas de sens : on ne montre que Gratuit, Pro et Premium.
  const cards = annual ? PRICING_CARDS.filter((c) => c.plan !== "PASS") : PRICING_CARDS;
  const goTo = (i: number, smooth = true) => {
    const el = track.current?.children[i] as HTMLElement | undefined;
    if (!el || !track.current) return;
    const t = track.current;
    const left = el.getBoundingClientRect().left - t.getBoundingClientRect().left + t.scrollLeft;
    t.scrollTo({ left: left - (t.clientWidth - el.clientWidth) / 2, behavior: smooth ? "smooth" : "auto" });
  };
  useEffect(() => {
    const t = track.current;
    if (!t || t.scrollWidth <= t.clientWidth) return;
    goTo(cards.findIndex((c) => c.plan === focusPlan), false);
    const onScroll = () => {
      const tr = t.getBoundingClientRect();
      const mid = tr.left + tr.width / 2;
      let best = 0, d = Infinity;
      Array.from(t.children).forEach((c, i) => { const r = (c as HTMLElement).getBoundingClientRect(); const dd = Math.abs(r.left + r.width / 2 - mid); if (dd < d) { d = dd; best = i; } });
      setActive(best);
    };
    onScroll();
    t.addEventListener("scroll", onScroll, { passive: true });
    return () => t.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Changement mensuel/annuel : le nombre de cartes change, on recentre sur Pro.
  useEffect(() => {
    const i = Math.max(0, cards.findIndex((c) => c.plan === focusPlan));
    setActive(i);
    requestAnimationFrame(() => goTo(i, false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annual]);

  const pay = async (offer: OfferId) => {
    if (!cgv) {
      setErr("Coche la case pour accepter les CGU/CGV avant de payer.");
      document.getElementById("cgv-accept")?.focus();
      return;
    }
    setBusy(offer);
    setErr("");
    try {
      const res = await fetch("/api/paiements/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ offer, acceptCgv: true }) });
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
        <div role="group" aria-label="Période de facturation Pro et Premium" className="inline-flex rounded-full border border-line bg-white p-1 shadow-[0_2px_8px_rgba(15,18,56,0.05)]">
          {[false, true].map((a) => (
            <button
              key={String(a)}
              type="button"
              aria-pressed={annual === a}
              data-testid={a ? "billing-annual" : "billing-monthly"}
              onClick={() => setAnnual(a)}
              className={cn("focus-ring h-11 rounded-full px-5 text-[15px] sm:h-9 sm:px-4 sm:text-[13.5px] font-semibold transition-colors", annual === a ? "bg-primary text-white" : "text-ink-secondary hover:text-ink")}
            >
              {a ? "Annuel" : "Mensuel"}
            </button>
          ))}
        </div>
        <p className="px-2 text-center text-[14px] text-ink-secondary sm:text-[12.5px]">
          Annuel : <b className="text-success-text">−{ANNUAL_DISCOUNT_PERCENT} % sur Pro et Premium</b> · Pass 7 jours dans « Mensuel »
        </p>
      </div>

      <div role="tablist" aria-label="Choisir une offre" className="mt-7 flex justify-center gap-1.5 md:hidden" data-testid="offer-chips">
        {cards.map((c, i) => (
          <button key={c.plan} type="button" role="tab" aria-selected={active === i} onClick={() => goTo(i)} className={cn("focus-ring h-11 whitespace-nowrap rounded-full px-3.5 text-[14px] font-semibold transition-colors", active === i ? "bg-primary text-white" : "bg-white text-ink-secondary ring-1 ring-line")}>{c.plan === "PASS" ? "Pass" : c.name}</button>
        ))}
      </div>
      <div ref={track} data-testid="plans-track" className={cn("no-scrollbar -mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 pt-1 md:mt-10 md:grid md:snap-none md:gap-5 md:overflow-visible md:p-0", annual ? "md:mx-auto md:max-w-5xl md:grid-cols-3" : "md:mx-0 md:grid-cols-2 xl:grid-cols-4")}>
        {cards.map((card) => {
          const featured = card.plan === "PRO";
          const offerId = offerFor(card.plan, annual);
          const offer = offerId ? OFFERS[offerId] : null;
          const price = offer ? formatFcfa(offer.amount) : "0";
          const period = card.plan === "FREE" ? "FCFA · pour toujours" : card.plan === "PASS" ? "FCFA · 7 jours" : `FCFA ${offer!.recurringLabel}`;
          const ai = card.plan === "PRO" || card.plan === "PREMIUM" ? annualInfo(card.plan) : null;
          const yearly = annual && !!ai;
          const current = account?.loggedIn && account.plan === card.plan;
          const lower = account?.loggedIn && PLAN_RANK[card.plan] < PLAN_RANK[account.plan];
          return (
            <div
              key={card.plan}
              data-testid={`plan-${card.plan}`}
              className={cn(
                "relative flex w-[86%] max-w-[360px] shrink-0 snap-center flex-col rounded-3xl border p-6 md:h-full md:w-auto md:max-w-none md:p-7",
                featured ? "noise overflow-hidden border-primary bg-primary text-white shadow-glow" : "border-line bg-surface"
              )}
            >
              {featured && <span data-testid="badge-popular" className="absolute right-5 top-5 rounded-full bg-white/15 px-3 py-1 font-mono text-[11px] uppercase tracking-wider">Le plus choisi</span>}
              <h3 className="text-lg font-bold">{card.name}</h3>
              <p className={cn("mt-1 min-h-[40px] text-[15px] sm:text-sm", featured ? "text-white/75" : "text-ink-secondary")}>{card.desc}</p>
{yearly && ai ? (
                <p data-testid={`annual-full-${card.plan}`} className="mt-5 flex flex-wrap items-center gap-2">
                  <s className={cn("font-mono text-[15px]", featured ? "text-white/60" : "text-ink-secondary")}>{formatFcfa(ai.full)} FCFA</s>
                  <span data-testid={`annual-badge-${card.plan}`} className={cn("rounded-full px-2 py-0.5 text-[12px] font-bold", featured ? "bg-white text-primary" : "bg-success-bg text-success-text")}>−{ai.percent} %</span>
                </p>
              ) : (
                <p className="mt-5 h-[26px] max-md:hidden" aria-hidden />
              )}
              <p className={cn("flex flex-wrap items-baseline gap-x-2", yearly ? "mt-1.5" : "mt-1.5 max-md:mt-5")}>
                <span data-testid={`price-${card.plan}`} className="font-mono text-[40px] font-semibold leading-none tracking-tight sm:text-[42px]">{price.split(/(\s)/).map((g, i) => (/\s/.test(g) ? <span key={i} className="inline-block w-[0.22em] overflow-hidden align-baseline">{g}</span> : g))}</span>
                <span className={cn("text-sm", featured ? "text-white/75" : "text-ink-secondary")}>{period}</span>
              </p>
              {ai ? (
                <p data-testid={card.plan === "PREMIUM" ? "premium-saving" : `saving-${card.plan}`} className={cn("mt-2 min-h-5 text-[13.5px] font-semibold sm:text-[12.5px]", featured ? "text-white" : "text-success-text")}>
                  {yearly ? `Soit ${formatFcfa(ai.perMonth)} FCFA / mois` : `ou ${formatFcfa(ai.amount)} FCFA / an (−${ai.percent} %)`}
                </p>
              ) : card.plan === "PASS" ? (
                <p className="mt-2 min-h-5 text-[13.5px] text-ink-secondary sm:text-[12.5px]">Sans abonnement, sans renouvellement</p>
              ) : (
                <p className="mt-2 min-h-5" />
              )}
              <ul className="mt-6 flex-1 space-y-3 text-[15px] sm:text-sm">
                {card.features.map((f) => {
                  const soon = f.includes("(à venir)");
                  return (
                    <li key={f} className="flex items-start gap-3">
                      <span className={cn("mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full", featured ? "bg-white/20" : "bg-primary-muted text-primary")}>
                        {soon ? <Sparkles size={11} /> : <Check size={12} />}
                      </span>
                      <span>
                        {f.replace(" (à venir)", "")}
                        {soon && <span className="ml-1.5 rounded-full bg-warning-bg px-1.5 py-[1px] text-[12px] font-semibold text-warning-text">à venir</span>}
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
                {variant === "tarifs" && card.plan !== "FREE" && <p className={cn("mt-2 text-center text-[13px]", featured ? "text-white/80" : "text-ink-secondary")}>+ frais Mobile Money à la charge du client</p>}
              </div>
            </div>
          );
        })}
      </div>
      {paymentsEnabled && (
        <label htmlFor="cgv-accept" data-testid="cgv-label" className="relative mx-auto mt-6 flex min-h-[44px] max-w-2xl cursor-pointer items-start gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-[14px] text-ink-secondary sm:text-[13px]">
          <input id="cgv-accept" data-testid="cgv-accept" type="checkbox" checked={cgv} onChange={(e) => { setCgv(e.target.checked); if (e.target.checked) setErr(""); }} className="peer sr-only" />
          <span aria-hidden="true" data-testid="cgv-box" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-line bg-white text-white transition-colors peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40">
            {cgv && <Check className="h-4 w-4" strokeWidth={3} />}
          </span>
          <span>
            J&apos;ai lu et j&apos;accepte les{" "}
            <a href="/cgu-cgv" target="_blank" rel="noopener" className="font-semibold text-primary underline">conditions générales d&apos;utilisation et de vente (CGU/CGV)</a>{" "}
            et la{" "}
            <a href="/confidentialite" target="_blank" rel="noopener" className="font-semibold text-primary underline">politique de confidentialité</a>. Je comprends que l&apos;accès payant commence dès la confirmation du paiement.
          </span>
        </label>
      )}
      {err && <p role="alert" data-testid="pricing-error" className="mt-5 text-center text-sm font-medium text-danger">{err}</p>}
      <p data-testid="fee-note" className="mx-auto mt-6 max-w-2xl text-center text-[14px] text-ink-secondary sm:text-[12.5px]">Prix en FCFA (XOF), TTC. Paiement Mobile Money et carte via SasPay. <b className="font-semibold text-ink">Frais de paiement Mobile Money à la charge du client</b> (ajoutés au montant par l&apos;opérateur lors du paiement). Le Pass et les mois achetés ne se renouvellent pas automatiquement.</p>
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
  if (p.account.isAdmin) return <span data-testid={testid} className={cn(base, "pointer-events-none text-[13px] leading-tight")}><Check size={16} className="shrink-0" /> Déjà inclus · compte administrateur</span>;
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
