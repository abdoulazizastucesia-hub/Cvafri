"use client";

import { useEffect, useId, useState } from "react";
import { Check, Palette } from "lucide-react";
import { CV_COLORS, colorLabel, cvPalette, isHexColor, normalizeColor } from "@/lib/cv-colors";
import { cn } from "@/lib/cn";

/** Sélecteur de couleur du CV : 10 préréglages + couleur personnalisée (hex + sélecteur natif). */
export function ColorPicker({ value, onChange, compact, idPrefix = "cv-color" }: { value: string; onChange: (hex: string) => void; compact?: boolean; idPrefix?: string }) {
  const current = normalizeColor(value);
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
      <p id={labelId} className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
        <Palette size={15} className="text-primary" /> Couleur du CV
        <span className="ml-1 truncate text-[12px] font-normal text-ink-secondary" data-testid="color-current">{colorLabel(current)}</span>
      </p>
      <div role="radiogroup" aria-labelledby={labelId} className="mt-2.5 flex flex-wrap gap-2">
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
              className={cn("focus-ring grid h-8 w-8 place-items-center rounded-full ring-offset-2 transition-transform hover:scale-110", on ? "ring-2 ring-ink" : "ring-1 ring-black/10")}
              style={{ backgroundColor: c.hex }}
            >
              {on && <Check size={15} strokeWidth={3} style={{ color: cvPalette(c.hex).headerText }} />}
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
          data-testid="color-native"
          className={cn("h-9 w-11 cursor-pointer rounded-lg border bg-white p-0.5", !isPreset ? "border-ink ring-2 ring-ink/20" : "border-[#E2DEEA]")}
        />
        <label htmlFor={`${idPrefix}-hex`} className="text-[12.5px] font-medium text-ink-secondary">Personnalisée</label>
        <input
          id={`${idPrefix}-hex`}
          value={hex}
          onChange={(e) => { const v = e.target.value; setHex(v.toUpperCase()); if (isHexColor(v.startsWith("#") ? v : `#${v}`)) commitHex(v); }}
          onBlur={(e) => commitHex(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commitHex((e.target as HTMLInputElement).value); } }}
          maxLength={7}
          spellCheck={false}
          aria-invalid={!!err || undefined}
          aria-describedby={err ? `${idPrefix}-hex-err` : undefined}
          data-testid="color-hex"
          className={cn("input h-9 w-[104px] font-mono text-[13px] uppercase", err && "border-danger")}
        />
      </div>
      {err && <p id={`${idPrefix}-hex-err`} className="mt-1 text-xs font-medium text-danger">{err}</p>}
    </div>
  );
}
