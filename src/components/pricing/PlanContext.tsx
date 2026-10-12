"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Crown, Sparkles, X } from "lucide-react";
import { FEATURE_COPY, type Feature, type PlanId } from "@/lib/plans";

export type ClientPlan = { plan: PlanId; planLabel: string; expiresAt: string | null; paid: boolean };

type Ctx = ClientPlan & { openUpsell: (f: Feature) => void };
const PlanCtx = createContext<Ctx>({ plan: "PRO", planLabel: "Pro", expiresAt: null, paid: true, openUpsell: () => {} });
export const usePlan = () => useContext(PlanCtx);

const UPSELL_EVENT = "cvafri:upsell";
/** Ouvre la fenêtre « Passe à Pro » depuis n'importe où (même hors du contexte React). */
export const requestUpsell = (feature: Feature) => window.dispatchEvent(new CustomEvent(UPSELL_EVENT, { detail: feature }));

let fetchPatched = false;
/** Toute réponse API 402 { upsell: true } ouvre automatiquement la fenêtre (une seule interception globale). */
function patchFetch() {
  if (fetchPatched || typeof window === "undefined") return;
  fetchPatched = true;
  const orig = window.fetch.bind(window);
  window.fetch = async (...args: Parameters<typeof fetch>) => {
    const res = await orig(...args);
    if (res.status === 402) {
      res.clone().json().then((j: { upsell?: boolean; feature?: Feature }) => { if (j?.upsell && j.feature) requestUpsell(j.feature); }).catch(() => {});
    }
    return res;
  };
}

export function PlanProvider({ value, children }: { value: ClientPlan; children: React.ReactNode }) {
  const [feature, setFeature] = useState<Feature | null>(null);
  const openUpsell = useCallback((f: Feature) => setFeature(f), []);
  useEffect(() => {
    patchFetch();
    const on = (e: Event) => setFeature((e as CustomEvent<Feature>).detail);
    window.addEventListener(UPSELL_EVENT, on);
    return () => window.removeEventListener(UPSELL_EVENT, on);
  }, []);
  return (
    <PlanCtx.Provider value={{ ...value, openUpsell }}>
      {children}
      <AnimatePresence>{feature && <UpsellModal feature={feature} onClose={() => setFeature(null)} />}</AnimatePresence>
    </PlanCtx.Provider>
  );
}

export function UpsellModal({ feature, onClose }: { feature: Feature; onClose: () => void }) {
  const copy = FEATURE_COPY[feature];
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <motion.div className="fixed inset-0 z-[80] sheet-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="upsell-title"
        data-testid="upsell-modal"
        data-feature={feature}
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.95, y: 8 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.97, opacity: 0 }}
        className="sheet-panel relative overflow-hidden sm:max-w-md sm:rounded-3xl"
      >
        <div className="bg-[linear-gradient(135deg,#6542DC,#8A63F5)] px-6 pb-6 pt-7 text-white">
          <button ref={closeRef} onClick={onClose} aria-label="Fermer" className="focus-ring absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/15 hover:bg-white/25"><X size={17} /></button>
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><Crown size={24} /></span>
          <p id="upsell-title" className="mt-4 text-xl font-bold leading-snug">{copy.title}</p>
        </div>
        <div className="px-6 pb-6 pt-5">
          <p className="text-[15px] leading-relaxed text-ink-body">{copy.text}</p>
          <ul className="mt-4 space-y-2 text-[14px] text-ink">
            {feature === "scanner" ? (
              <>
                <li className="flex items-start gap-2"><Sparkles size={15} className="mt-1 shrink-0 text-primary" /><span><b>Premium</b> — 7 500 FCFA / mois</span></li>
                <li className="flex items-start gap-2"><Sparkles size={15} className="mt-1 shrink-0 text-primary" /><span><b>Premium annuel</b> — 63 000 FCFA / an (−30 %)</span></li>
              </>
            ) : (
              <>
                <li className="flex items-start gap-2"><Sparkles size={15} className="mt-1 shrink-0 text-primary" /><span><b>Pass Candidature</b> — 2 000 FCFA, tout débloqué 7 jours</span></li>
                <li className="flex items-start gap-2"><Sparkles size={15} className="mt-1 shrink-0 text-primary" /><span><b>Pro</b> — 3 500 FCFA / mois, tout illimité</span></li>
              </>
            )}
          </ul>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
            <Link href="/tarifs" data-testid="upsell-cta" className="btn-primary h-11 flex-1 justify-center rounded-xl text-[15px] font-semibold">
              Voir les offres <ArrowRight size={16} />
            </Link>
            <button onClick={onClose} className="focus-ring h-11 rounded-xl border border-line px-4 text-[14px] font-medium text-ink hover:bg-surface">Plus tard</button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
