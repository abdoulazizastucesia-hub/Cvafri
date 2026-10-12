"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { usePlan } from "./PlanContext";
import type { Feature } from "@/lib/plans";

const NAMES: Partial<Record<Feature, string>> = { tracker: "Le tracker", checklist: "La checklist", adapter: "L'adaptation de CV", email: "Les mails de candidature" };

/** Bandeau des modules réservés à Pro (compte gratuit) : consultation de l'existant, création bloquée. */
export function ProBanner({ feature }: { feature: Feature }) {
  const { paid } = usePlan();
  if (paid) return null;
  return (
    <div className="px-4 pt-5 sm:px-8 lg:pl-8 lg:pr-9">
      <div data-testid="pro-banner" data-feature={feature} className="flex flex-col gap-2 rounded-xl border border-[#E6DDFB] bg-[#FCFAFE] px-4 py-3 text-[13.5px] text-ink-body sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2"><Lock size={15} className="shrink-0 text-primary" /> {NAMES[feature] ?? "Cette fonction"} est inclus dans Pro et le Pass Candidature. Tes éléments existants restent consultables.</p>
        <Link href="/tarifs" className="inline-flex min-h-[44px] shrink-0 items-center font-semibold text-primary hover:underline sm:min-h-0">Voir les offres →</Link>
      </div>
    </div>
  );
}
