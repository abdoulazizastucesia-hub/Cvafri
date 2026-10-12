"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, GraduationCap, Sparkles, User } from "lucide-react";
import { cn } from "@/lib/cn";

const steps = [
  { key: "profil", label: "Profil", icon: User },
  { key: "exp", label: "Expérience", icon: Briefcase },
  { key: "form", label: "Formation", icon: GraduationCap },
  { key: "comp", label: "Compétences", icon: Sparkles },
] as const;

/** Artefact 1 : mini-assistant CV interactif (démo, données statiques). */
export function ArtifactWizard() {
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<"local" | "intl">("local");

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2">
        <div role="tablist" aria-label="Mode du CV" className="inline-flex rounded-full bg-primary-muted p-1 text-[11px] font-semibold">
          {(["local", "intl"] as const).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={cn("focus-ring relative min-h-[44px] rounded-full px-4 py-1.5 text-[13px] transition-colors sm:min-h-0 sm:px-3 sm:text-[11px]", mode === m ? "text-white" : "text-primary")}
            >
              {mode === m && <motion.span layoutId="mode-pill" className="absolute inset-0 rounded-full bg-primary" />}
              <span className="relative">{m === "local" ? "Local Afrique" : "International"}</span>
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] text-ink-secondary">Étape {step + 1}/4</span>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-1.5">
        {steps.map((s, i) => (
          <button key={s.key} onClick={() => setStep(i)} className="focus-ring group min-h-[44px] rounded-xl pt-1 text-left" aria-label={`Aller à l'étape ${s.label}`}>
            <div className="h-1.5 overflow-hidden rounded-full bg-primary-muted">
              <motion.div className="h-full bg-primary" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.4 }} />
            </div>
            <span className={cn("mt-1.5 flex items-center gap-1 text-[11.5px] font-semibold sm:text-[10px]", i === step ? "text-primary" : "text-ink-secondary")}>
              <s.icon size={11} /> <span className="truncate">{s.label}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="relative mt-4 flex-1 overflow-hidden rounded-2xl border border-line bg-white p-4">
        <div className="flex items-center gap-3">
          <AnimatePresence initial={false}>
            {mode === "local" && (
              <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: 44, opacity: 1 }} exit={{ width: 0, opacity: 0 }} className="h-11 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-primary-soft to-primary">
                <div className="grid h-11 w-11 place-items-center text-sm font-bold text-white">AK</div>
              </motion.div>
            )}
          </AnimatePresence>
          <div>
            <p className="text-sm font-bold">Aïcha Kaboré</p>
            <p className="text-[11px] text-ink-secondary">Chargée de communication · Ouagadougou</p>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={step + mode} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="mt-3 space-y-1.5 text-[11px]">
            {step === 0 && (
              <>
                <Field k="E-mail" v="aicha.kabore@mail.bf" />
                <Field k="Téléphone" v="+226 70 00 00 00" />
                {mode === "local" ? <Field k="Nationalité" v="Burkinabè · Célibataire" /> : <Field k="Note" v="Photo & état civil masqués (ATS-strict)" accent />}
              </>
            )}
            {step === 1 && (
              <>
                <Field k="2023 — Présent" v="Chargée de com · Orange Burkina" />
                <Field k="2021 — 2023" v="Stagiaire marketing · Coris Bank" />
                <Field k="Verbe d'action" v="« Piloté », « Augmenté de 35 % »" accent />
              </>
            )}
            {step === 2 && (
              <>
                <Field k="2021" v={mode === "local" ? "Licence Communication · Univ. Joseph Ki-Zerbo" : "Bachelor's in Communication"} />
                <Field k="2018" v={mode === "local" ? "Baccalauréat série A4" : "High school diploma"} />
              </>
            )}
            {step === 3 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {["Canva", "Community management", "Rédaction", "Google Ads", mode === "local" ? "Mooré (natif)" : "Anglais B2", "Excel"].map((t) => (
                  <span key={t} className="rounded-lg bg-primary-muted px-2 py-1 font-medium text-primary">{t}</span>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="focus-ring min-h-[44px] rounded-xl px-4 py-2 text-[14px] font-semibold text-primary disabled:opacity-40 sm:min-h-0 sm:text-xs">Retour</button>
        <button onClick={() => setStep((s) => (s + 1) % 4)} className="focus-ring min-h-[44px] rounded-xl bg-primary px-5 py-2 text-[14px] font-semibold text-white hover:bg-primary-soft sm:min-h-0 sm:text-xs">
          {step === 3 ? "Recommencer" : "Suivant"}
        </button>
      </div>
    </div>
  );
}

function Field({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-3 rounded-lg px-2 py-1.5", accent ? "bg-primary-muted text-primary" : "bg-surface")}>
      <span className="shrink-0 text-ink-secondary">{k}</span>
      <span className="truncate text-right font-medium">{v}</span>
    </div>
  );
}
