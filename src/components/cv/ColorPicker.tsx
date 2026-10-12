"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Lock, Palette } from "lucide-react";
import { usePlan } from "@/components/pricing/PlanContext";
import { DEFAULT_CV_COLOR, CV_COLORS, colorLabel, cvPalette, isHexColor, normalizeColor } from "@/lib/cv-colors";
import { cn } from "@/lib/cn";

/** Sélecteur de couleur du CV : 10 préréglages + couleur personnalisée (hex + sélecteur natif). */
export function ColorPicker({ value, onChange: rawOnChange, compact, idPrefix = "cv-color" }: { value: string; onChange: (hex: string) => void; compact?: boolean; idPrefix?: string }) {
  const current = normalizeColor(value);
  const { paid, openUpsell } = usePlan();
  // Offre gratuite : violet CVafri, ou la couleur déjà enregistrée sur ce CV (données existantes conservées).
  const initial = useRef(current).current;
  const allowed = (hex: string) => paid || hex === DEFAULT_CV_COLOR || hex === initial;
  const onChange = (hex: string) => (allowed(hex.toUpperCase()) ? rawOnChange(hex) : openUpsell("color"));
  const [hex, setHex] = useState(current);
  const [err, setErr] = useState("");
  const labelId = useId();
  useEffect(() => { setHex(current); setErr(""); }, [current]);
  const isPreset = CV_COLORS.some((c) => c.hex.toUpperCase() === current);

  const commitHex = (raw: string) => {
    const v = (raw.startsWith("#") ? raw : `#${raw}`).trim();
    setHex(v.toUpperCase());
    if (isHexColor(v)) { setErr(""); onChange(v.toUpperCase()); }
    else setErr("Format attendu : #RRGGBB (ex. #1E3A5F).");
  };

  return (
    <div data-testid="color-picker" className={cn(compact ? "" : "rounded-xl border border-[#E8E5EF] bg-white p-3.5")}>
      <p id={labelId} className="flex flex-wrap items-center gap-1.5 text-[14px] font-semibold text-ink sm:text-[13px]">
        <Palette size={15} className="text-primary" /> Couleur du CV
        {!paid && <span data-testid="color-pro-badge" className="inline-flex items-center gap-1 rounded-full bg-primary-muted px-2 py-0.5 text-[10.5px] font-semibold text-primary"><Lock size={10} /> Pro</span>}
        <span className="ml-1 truncate text-[12px] font-normal text-ink-secondary" data-testid="color-current">{colorLabel(current)}</span>
      </p>
      <div role="radiogroup" aria-labelledby={labelId} className="mt-2.5 flex flex-wrap gap-2.5 sm:gap-2">
        {CV_COLORS.map((c) => {
          const on = c.hex.toUpperCase() === current;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={c.label}
              title={c.label}
              data-testid={`swatch-${c.id}`}
              onClick={() => onChange(c.hex.toUpperCase())}
              className={cn("focus-ring grid h-11 w-11 place-items-center rounded-full ring-offset-2 sm:h-8 sm:w-8 transition-transform hover:scale-110", on ? "ring-2 ring-ink" : "ring-1 ring-black/10")}
              style={{ backgroundColor: c.hex }}
            >
              {on ? <Check size={15} strokeWidth={3} style={{ color: cvPalette(c.hex).headerText }} /> : !allowed(c.hex.toUpperCase()) && <Lock size={11} strokeWidth={2.5} style={{ color: cvPalette(c.hex).headerText, opacity: 0.85 }} />}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <label htmlFor={`${idPrefix}-native`} className="sr-only">Choisir une couleur personnalisée</label>
        <input
          id={`${idPrefix}-native`}
          type="color"
          value={current.toLowerCase()}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          onClick={(e) => { if (!paid) { e.preventDefault(); openUpsell("color"); } }}
          data-testid="color-native"
          className={cn("h-11 w-12 cursor-pointer rounded-lg border bg-white p-0.5 sm:h-9 sm:w-11", !isPreset ? "border-ink ring-2 ring-ink/20" : "border-[#E2DEEA]")}
        />
        <label htmlFor={`${idPrefix}-hex`} className="text-[12.5px] font-medium text-ink-secondary">Personnalisée</label>
        <input
          id={`${idPrefix}-hex`}
          value={hex}
          readOnly={!paid}
          onFocus={() => { if (!paid) openUpsell("color"); }}
          onChange={(e) => { const v = e.target.value; setHex(v.toUpperCase()); if (isHexColor(v.startsWith("#") ? v : `#${v}`)) commitHex(v); }}
          onBlur={(e) => commitHex(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commitHex((e.target as HTMLInputElement).value); } }}
          maxLength={7}
          spellCheck={false}
          aria-invalid={!!err || undefined}
          aria-describedby={err ? `${idPrefix}-hex-err` : undefined}
          data-testid="color-hex"
          className={cn("input h-11 w-[116px] font-mono text-[13px] uppercase sm:h-9 sm:w-[104px]", err && "border-danger")}
        />
      </div>
      {err && <p id={`${idPrefix}-hex-err`} className="mt-1 text-xs font-medium text-danger">{err}</p>}
    </div>
  );
}
