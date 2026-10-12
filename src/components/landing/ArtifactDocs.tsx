"use client";

import { useEffect, useState } from "react";
import { Copy, FileText, Mail, Send, Stamp } from "lucide-react";
import { cn } from "@/lib/cn";

const docs = [
  {
    key: "motivation",
    label: "Motivation",
    icon: FileText,
    text: "Madame, Monsieur,\n\nTitulaire d'une Licence en communication et forte de deux ans d'expérience chez Orange Burkina, je souhaite rejoindre votre équipe en tant que Chargée de communication digitale…",
  },
  {
    key: "stage",
    label: "Stage",
    icon: Stamp,
    text: "Objet : Demande de stage académique\n\nÉtudiante en Master 1 Marketing à l'ISM de Dakar, je sollicite un stage de trois mois au sein de votre direction commerciale, à compter du 1er juillet…",
  },
  {
    key: "relance",
    label: "E-mail relance",
    icon: Mail,
    text: "Objet : Suivi de ma candidature — Analyste financier\n\nBonjour Monsieur Diallo,\n\nJe me permets de revenir vers vous concernant ma candidature envoyée le 2 octobre…",
  },
] as const;

/** Artefact 3 : générateurs de documents (templates + heuristiques en V1). */
export function ArtifactDocs() {
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);
  const full = docs[active].text;

  useEffect(() => {
    setShown(0);
    // AI_PLUGIN_POINT: brancher ici un modèle pour enrichir le texte généré
    const id = window.setInterval(() => setShown((n) => (n >= full.length ? n : n + 3)), 18);
    return () => window.clearInterval(id);
  }, [full]);

  return (
    <div className="flex h-full flex-col">
      <div role="tablist" aria-label="Type de document" className="grid grid-cols-3 gap-1.5">
        {docs.map((d, i) => (
          <button
            key={d.key}
            role="tab"
            aria-selected={active === i}
            onClick={() => setActive(i)}
            className={cn(
              "focus-ring flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11.5px] sm:min-h-0 sm:text-[10px] font-semibold transition-colors",
              active === i ? "border-primary bg-primary-muted text-primary" : "border-line bg-white text-ink-secondary hover:text-primary"
            )}
          >
            <d.icon size={15} /> {d.label}
          </button>
        ))}
      </div>
      <div className="relative mt-3 flex-1 rounded-2xl border border-line bg-white p-4 shadow-soft">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary">Aperçu · modèle CVafri</span>
          <span className="flex gap-1 text-primary"><Copy size={13} /><Send size={13} /></span>
        </div>
        <p className="min-h-[150px] whitespace-pre-line font-serif text-[15px] leading-snug text-ink">
          {full.slice(0, shown)}
          <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-primary-soft" />
        </p>
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px]">
        <span className="text-ink-secondary">Ton : <b className="text-ink">Formel</b> · Longueur : <b className="text-ink">Courte</b></span>
        <span className="rounded-full bg-success/10 px-2 py-0.5 font-semibold text-success">Prêt à exporter</span>
      </div>
    </div>
  );
}
