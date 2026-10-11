"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { MOIS, MOIS_COURTS, formatDate, isPartialDate } from "@/components/cv/types";

const JOURS = ["L", "M", "M", "J", "V", "S", "D"];
const pad = (n: number) => String(n).padStart(2, "0");

type View = "mois" | "jour" | "annees";

/**
 * Sélecteur de date (palette violette) : mois/année par défaut, jour exact en option.
 * Valeur : "AAAA-MM" ou "AAAA-MM-JJ" ("" si vide).
 */
export function DatePicker({
  id,
  value,
  onChange,
  disabled,
  disabledLabel,
  placeholder = "Choisir une date",
  ariaLabel,
  invalid,
  describedBy,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  disabledLabel?: string;
  placeholder?: string;
  ariaLabel?: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  const now = new Date();
  const valid = isPartialDate(value);
  const [vy, vm, vd] = valid ? value.split("-").map(Number) : [now.getFullYear(), now.getMonth() + 1, undefined];
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(vy);
  const [month, setMonth] = useState(vm);
  const [view, setView] = useState<View>(valid && vd ? "jour" : "mois");
  const ref = useRef<HTMLDivElement>(null);
  const popId = useId();

  useEffect(() => {
    if (!open) return;
    setYear(vy);
    setMonth(vm);
    setView(valid && vd ? "jour" : "mois");
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const pickMonth = (m: number) => {
    setMonth(m);
    if (view === "jour") return;
    onChange(`${year}-${pad(m)}`);
    setOpen(false);
  };
  const pickDay = (d: number) => {
    onChange(`${year}-${pad(month)}-${pad(d)}`);
    setOpen(false);
  };
  const shiftMonth = (delta: number) => {
    let m = month + delta, y = year;
    if (m < 1) { m = 12; y--; } else if (m > 12) { m = 1; y++; }
    setMonth(m); setYear(y);
  };

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDow = (new Date(year, month - 1, 1).getDay() + 6) % 7; // lundi = 0
  const decadeStart = Math.floor(year / 12) * 12;
  const label = disabled && disabledLabel ? disabledLabel : valid ? formatDate(value) : "";

  return (
    <div ref={ref} className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popId : undefined}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "input mt-1 flex h-[38px] items-center justify-between gap-2 text-left",
          disabled && "cursor-not-allowed bg-surface-2 text-ink-secondary",
          invalid && !disabled && "border-danger ring-4 ring-danger/10",
          open && "border-primary ring-4 ring-primary/15"
        )}
      >
        <span className={cn("truncate first-letter:uppercase", !label && "text-[#8A8D9B]")}>{label || placeholder}</span>
        <CalendarDays size={17} className={disabled ? "text-ink-secondary/60" : "text-primary-deep"} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={popId}
            role="dialog"
            aria-label="Choisir une date"
            data-testid="date-popover"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute left-0 top-full z-40 mt-2 w-[296px] rounded-2xl border border-[#E6E0F7] bg-white p-3 shadow-[0_18px_50px_-14px_rgba(76,47,175,0.45)]"
          >
            {/* Onglets précision */}
            <div className="mb-2 grid grid-cols-2 rounded-lg bg-primary-tile p-0.5 text-[12px] font-semibold">
              {(["mois", "jour"] as const).map((v) => (
                <button key={v} type="button" onClick={() => setView(v)} className={cn("focus-ring rounded-md py-1.5 transition-colors", (view === v || (view === "annees" && v === "mois")) ? "bg-white text-primary shadow-sm" : "text-ink-secondary hover:text-primary")}>
                  {v === "mois" ? "Mois / année" : "Jour précis"}
                </button>
              ))}
            </div>

            {/* En-tête navigation */}
            <div className="flex items-center justify-between px-1 py-1">
              <button type="button" aria-label="Précédent" onClick={() => (view === "jour" ? shiftMonth(-1) : view === "annees" ? setYear(year - 12) : setYear(year - 1))} className="focus-ring grid h-8 w-8 place-items-center rounded-lg text-primary-deep hover:bg-primary-muted"><ChevronLeft size={17} /></button>
              <button type="button" onClick={() => setView(view === "annees" ? "mois" : "annees")} className="focus-ring rounded-lg px-2 py-1 text-[14px] font-bold capitalize text-ink hover:bg-primary-muted hover:text-primary" aria-label="Choisir l'année">
                {view === "jour" ? `${MOIS[month - 1]} ${year}` : view === "annees" ? `${decadeStart} – ${decadeStart + 11}` : year}
              </button>
              <button type="button" aria-label="Suivant" onClick={() => (view === "jour" ? shiftMonth(1) : view === "annees" ? setYear(year + 12) : setYear(year + 1))} className="focus-ring grid h-8 w-8 place-items-center rounded-lg text-primary-deep hover:bg-primary-muted"><ChevronRight size={17} /></button>
            </div>

            {view === "annees" && (
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {Array.from({ length: 12 }, (_, i) => decadeStart + i).map((y) => (
                  <button key={y} type="button" onClick={() => { setYear(y); setView("mois"); }} className={cn("focus-ring h-9 rounded-lg text-[13px] font-medium", y === vy && valid ? "bg-primary text-white" : y === now.getFullYear() ? "text-primary ring-1 ring-primary/40 hover:bg-primary-muted" : "text-ink hover:bg-primary-muted")}>{y}</button>
                ))}
              </div>
            )}

            {view === "mois" && (
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {MOIS_COURTS.map((m, i) => {
                  const sel = valid && vy === year && vm === i + 1;
                  const cur = now.getFullYear() === year && now.getMonth() === i;
                  return (
                    <button key={m} type="button" aria-label={`${MOIS[i]} ${year}`} aria-pressed={sel} onClick={() => pickMonth(i + 1)} className={cn("focus-ring h-10 rounded-lg text-[13px] font-medium capitalize transition-colors", sel ? "bg-primary text-white shadow-glow" : cur ? "text-primary ring-1 ring-primary/40 hover:bg-primary-muted" : "text-ink hover:bg-primary-muted hover:text-primary")}>
                      {m}
                    </button>
                  );
                })}
              </div>
            )}

            {view === "jour" && (
              <div className="mt-1">
                <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-ink-secondary">
                  {JOURS.map((j, i) => <span key={i} className="py-1">{j}</span>)}
                </div>
                <div className="grid grid-cols-7 gap-0.5">
                  {Array.from({ length: firstDow }, (_, i) => <span key={`e${i}`} />)}
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => {
                    const sel = valid && vd === d && vm === month && vy === year;
                    const today = now.getFullYear() === year && now.getMonth() + 1 === month && now.getDate() === d;
                    return (
                      <button key={d} type="button" aria-label={`${d} ${MOIS[month - 1]} ${year}`} onClick={() => pickDay(d)} className={cn("focus-ring h-8 rounded-lg text-[12.5px] font-medium", sel ? "bg-primary text-white" : today ? "text-primary ring-1 ring-primary/40" : "text-ink hover:bg-primary-muted hover:text-primary")}>
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-3 flex items-center justify-between border-t border-line pt-2">
              <button type="button" onClick={() => { onChange(""); setOpen(false); }} className="focus-ring inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-ink-secondary hover:text-danger"><X size={13} /> Effacer</button>
              <button type="button" onClick={() => { onChange(`${now.getFullYear()}-${pad(now.getMonth() + 1)}`); setOpen(false); }} className="focus-ring rounded-md px-2 py-1 text-[12px] font-semibold text-primary hover:bg-primary-muted">Ce mois-ci</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
