"use client";

import { useMemo, useState } from "react";
import { Check, Plus } from "lucide-react";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { cn } from "@/lib/cn";

const offerKeywords = ["React", "TypeScript", "API REST", "Scrum", "Docker", "Anglais"];
const technicalChecks = [
  { label: "Sections clés présentes", ok: true },
  { label: "Contact professionnel", ok: true },
  { label: "Dates cohérentes", ok: true },
  { label: "Pas de tableau ni colonne", ok: false },
];

/** Artefact 2 : double jauge (technique ATS + matching offre). Démo heuristique côté client. */
export function ArtifactScore() {
  const [present, setPresent] = useState<string[]>(["React", "TypeScript", "API REST"]);
  const technical = 84;
  const matching = useMemo(() => Math.round(38 + (present.length / offerKeywords.length) * 60), [present]);

  const toggle = (k: string) => setPresent((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));

  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col items-center rounded-2xl border border-line bg-white p-3">
          <ScoreRing value={technical} size={104} stroke={9} label="Technique" />
        </div>
        <div className="flex flex-col items-center rounded-2xl border border-line bg-white p-3">
          <ScoreRing value={matching} size={104} stroke={9} label="Matching" color={matching >= 80 ? "#22B04B" : matching >= 60 ? "#7A52EF" : "#F5821F"} />
        </div>
      </div>
      <p className="mt-4 text-[11px] font-semibold text-ink-secondary">Mots-clés de l&apos;offre — clique pour les ajouter au CV</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {offerKeywords.map((k) => {
          const on = present.includes(k);
          return (
            <button
              key={k}
              onClick={() => toggle(k)}
              aria-pressed={on}
              className={cn(
                "focus-ring inline-flex min-h-[44px] items-center gap-1 rounded-full border px-3.5 py-1 text-[13px] sm:min-h-0 sm:px-2.5 sm:text-[11px] font-semibold transition-all",
                on ? "border-primary bg-primary text-white" : "border-dashed border-primary/40 bg-white text-primary hover:bg-primary-muted"
              )}
            >
              {on ? <Check size={11} /> : <Plus size={11} />} {k}
            </button>
          );
        })}
      </div>
      <ul className="mt-4 space-y-1.5 text-[11px]">
        {technicalChecks.map((c) => (
          <li key={c.label} className="flex items-center justify-between rounded-lg bg-surface px-2.5 py-1.5">
            <span>{c.label}</span>
            <span className={cn("font-mono font-semibold", c.ok ? "text-success" : "text-warning")}>{c.ok ? "OK" : "À revoir"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
