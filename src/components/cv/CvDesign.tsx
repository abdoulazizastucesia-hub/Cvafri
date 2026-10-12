"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, LayoutTemplate, Lightbulb, Lock, Plus, X } from "lucide-react";
import { usePlan } from "@/components/pricing/PlanContext";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import { DEMO_CV } from "@/lib/cv-demo";
import {
  FONTS, FONT_IDS, INTERETS_SUGGERES, MAX_INTERETS, PROFIL_EXEMPLES, PROFIL_MAX, PROFIL_MIN, SECTION_LABELS, TEMPLATES,
  isFreeTemplate, type HideableId, type SectionId, type TemplateId,
} from "@/lib/cv-templates";
import { CvPreview } from "./CvPreview";
import type { CvData, CvMode } from "./types";

type Update = <K extends keyof CvData>(k: K, v: CvData[K]) => void;

/** Vignette : la vraie mise en page du modèle avec des données de démonstration, réduite. */
export function TemplateThumb({ template, mode, couleur, width }: { template: TemplateId; mode: CvMode; couleur: string; width?: number }) {
  const data = useMemo(() => ({ ...DEMO_CV, template, couleur }), [template, couleur]);
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(width ?? 150);
  useEffect(() => {
    if (width || !box.current) return;
    const ro = new ResizeObserver(() => setW(box.current?.clientWidth || 150));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [width]);
  const s = w / 595;
  return (
    <div ref={box} aria-hidden="true" className="pointer-events-none relative overflow-hidden rounded-md bg-white" style={width ? { width, height: Math.round(842 * s) } : { width: "100%", aspectRatio: "595 / 842" }}>
      <div style={{ transform: `scale(${s})`, transformOrigin: "top left", width: 595, position: "absolute", top: 0, left: 0 }}>
        <CvPreview data={data} mode={mode} placeholders={false} testid="cv-thumb" />
      </div>
    </div>
  );
}

function useChooseTemplate(onChange: (t: TemplateId) => void) {
  const { paid, openUpsell } = usePlan();
  return { paid, choose: (t: TemplateId) => (paid || isFreeTemplate(t) ? onChange(t) : openUpsell("template")) };
}

function TemplateCard({ id, active, mode, couleur, onPick, paid, width }: { id: TemplateId; active: boolean; mode: CvMode; couleur: string; onPick: () => void; paid: boolean; width?: number }) {
  const t = TEMPLATES.find((x) => x.id === id)!;
  const locked = !paid && !t.free;
  return (
    <button type="button" onClick={onPick} data-testid={`tpl-${id}`} aria-pressed={active} aria-label={`Modèle ${t.label}${locked ? " (Pro)" : ""}`}
      className={cn("focus-ring group relative shrink-0 rounded-xl", !width && "block w-full min-w-0", " border bg-surface p-1.5 text-left transition", active ? "border-primary ring-2 ring-primary/30" : "border-[#E2DEEA] hover:border-primary/50")}>
      <TemplateThumb template={id} mode={mode} couleur={couleur} width={width} />
      <span className="mt-1.5 flex items-center justify-between gap-1 px-0.5">
        <span className="truncate text-[13px] font-semibold">{t.label}</span>
        {t.free ? <span className="rounded bg-[#E8F7EF] px-1.5 py-0.5 text-[10.5px] font-bold text-[#0F7A43]">Gratuit</span>
          : <span className="inline-flex items-center gap-0.5 rounded bg-primary-muted px-1.5 py-0.5 text-[10.5px] font-bold text-primary-deep">{locked && <Lock size={10} />}Pro</span>}
      </span>
      {active && <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-primary text-white shadow"><Check size={14} strokeWidth={3} /></span>}
    </button>
  );
}

/** Bandeau de modèles (défilement horizontal) + galerie complète. */
export function TemplatePicker({ value, onChange, mode, couleur }: { value: TemplateId; onChange: (t: TemplateId) => void; mode: CvMode; couleur: string }) {
  const { paid, choose } = useChooseTemplate(onChange);
  const [open, setOpen] = useState(false);
  return (
    <div data-testid="template-picker">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-bold uppercase tracking-wide text-primary-deep">Modèle : <span data-testid="template-current">{TEMPLATES.find((t) => t.id === value)?.label}</span></p>
        <button type="button" onClick={() => setOpen(true)} data-testid="open-gallery" className="focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-[13.5px] font-semibold text-primary-deep hover:bg-primary-muted"><LayoutTemplate size={16} /> Voir tous les modèles</button>
      </div>
      <div className="-mx-1 mt-1 flex snap-x gap-2.5 overflow-x-auto px-1 pb-2" data-testid="template-strip">
        {TEMPLATES.map((t) => <div key={t.id} className="snap-start"><TemplateCard id={t.id} active={value === t.id} mode={mode} couleur={couleur} onPick={() => choose(t.id)} paid={paid} width={96} /></div>)}
      </div>
      <TemplateGallery open={open} onClose={() => setOpen(false)} value={value} onChange={onChange} mode={mode} couleur={couleur} />
    </div>
  );
}

export function TemplateGallery({ open, onClose, value, onChange, mode, couleur }: { open: boolean; onClose: () => void; value: TemplateId; onChange: (t: TemplateId) => void; mode: CvMode; couleur: string }) {
  const { paid, choose } = useChooseTemplate((t) => { onChange(t); onClose(); });
  return (
    <Sheet open={open} onClose={onClose} full title="Choisis ton modèle de CV" testid="template-gallery">
      <p className="mb-4 text-[14px] text-ink-body/80">Change de modèle à tout moment : tes informations sont conservées. {paid ? "" : "Moderne et Minimal ATS sont gratuits ; les autres sont inclus dans Pro."}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {TEMPLATES.map((t) => (
          <div key={t.id} className="min-w-0">
            <div>
              <GalleryCard id={t.id} active={value === t.id} mode={mode} couleur={couleur} onPick={() => choose(t.id)} paid={paid} />
            </div>
            <p className="mt-1 px-1 text-[12px] leading-snug text-ink-body/80">{t.desc}</p>
          </div>
        ))}
      </div>
    </Sheet>
  );
}

/** Carte de galerie : vignette à la largeur de la colonne. */
function GalleryCard(p: { id: TemplateId; active: boolean; mode: CvMode; couleur: string; onPick: () => void; paid: boolean }) {
  return <TemplateCard {...p} />;
}

/** Personnalisation : police, forme de la photo, ordre et visibilité des sections. */
export function DesignPanel({ data, update, mode }: { data: CvData; update: Update; mode: CvMode }) {
  const order = data.ordre;
  const hidden = new Set<HideableId>(data.masquees);
  const toggle = (id: HideableId) => update("masquees", hidden.has(id) ? data.masquees.filter((x) => x !== id) : [...data.masquees, id]);
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const n = [...order];
    [n[i], n[j]] = [n[j], n[i]];
    update("ordre", n);
  };
  const rows: (HideableId)[] = ["profil", ...order];
  return (
    <div className="space-y-4" data-testid="design-panel">
      <div>
        <p className="text-[13px] font-semibold">Police</p>
        <div role="radiogroup" aria-label="Police du CV" className="mt-1.5 grid grid-cols-2 gap-2">
          {FONT_IDS.map((f) => (
            <button key={f} type="button" role="radio" aria-checked={data.police === f} onClick={() => update("police", f)} data-testid={`font-${f}`}
              style={{ fontFamily: FONTS[f].css }}
              className={cn("focus-ring min-h-[44px] rounded-lg border px-3 text-left text-[14px]", data.police === f ? "border-primary bg-primary-muted font-semibold text-primary-deep" : "border-[#E2DEEA] bg-white")}>
              {FONTS[f].label}
            </button>
          ))}
        </div>
      </div>
      {mode === "local" && (
        <div>
          <p className="text-[13px] font-semibold">Forme de la photo</p>
          <div role="radiogroup" aria-label="Forme de la photo" className="mt-1.5 grid grid-cols-2 gap-2">
            {([["rond", "Ronde"], ["carre", "Carrée"]] as const).map(([id, label]) => (
              <button key={id} type="button" role="radio" aria-checked={data.photoForme === id} onClick={() => update("photoForme", id)} data-testid={`photo-${id}`}
                className={cn("focus-ring inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3 text-[14px]", data.photoForme === id ? "border-primary bg-primary-muted font-semibold text-primary-deep" : "border-[#E2DEEA] bg-white")}>
                <span className={cn("h-5 w-5 bg-current opacity-60", id === "rond" ? "rounded-full" : "rounded-[4px]")} /> {label}
              </button>
            ))}
          </div>
        </div>
      )}
      <div>
        <p className="text-[13px] font-semibold">Sections : ordre et affichage</p>
        <ul className="mt-1.5 divide-y divide-[#EEEBF3] rounded-xl border border-[#E2DEEA] bg-white" data-testid="section-list">
          {rows.map((id) => {
            const i = id === "profil" ? -1 : order.indexOf(id as SectionId);
            const off = hidden.has(id);
            return (
              <li key={id} className="flex items-center gap-1 py-0.5 pl-3 pr-1" data-testid={`section-row-${id}`}>
                <span className={cn("min-w-0 flex-1 truncate text-[14px]", off && "text-ink-secondary line-through")}>{SECTION_LABELS[id]}</span>
                {i >= 0 && <>
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Monter ${SECTION_LABELS[id]}`} className="focus-ring grid h-11 w-11 place-items-center rounded-lg text-ink-secondary hover:bg-surface disabled:opacity-30"><ArrowUp size={17} /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === order.length - 1} aria-label={`Descendre ${SECTION_LABELS[id]}`} className="focus-ring grid h-11 w-11 place-items-center rounded-lg text-ink-secondary hover:bg-surface disabled:opacity-30"><ArrowDown size={17} /></button>
                </>}
                <button type="button" onClick={() => toggle(id)} aria-pressed={!off} data-testid={`toggle-${id}`} aria-label={`${off ? "Afficher" : "Masquer"} ${SECTION_LABELS[id]}`} className={cn("focus-ring grid h-11 w-11 place-items-center rounded-lg hover:bg-surface", off ? "text-ink-secondary" : "text-primary-deep")}>{off ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/** Présentation / profil : compteur 300–600 caractères + exemples. */
export function ProfilField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const n = value.trim().length;
  const state = n === 0 ? "empty" : n < PROFIL_MIN ? "short" : n > PROFIL_MAX ? "long" : "ok";
  const [ex, setEx] = useState(false);
  return (
    <div data-testid="profil-field">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor="profil" className="text-[14px] font-semibold sm:text-[13px]">Présentation / Profil <span className="font-normal text-ink-secondary">(facultatif, recommandé)</span></label>
      </div>
      <textarea id="profil" rows={5} value={value} onChange={(e) => onChange(e.target.value)} maxLength={PROFIL_MAX + 200}
        placeholder="En 3 à 4 phrases : ton métier, tes années d'expérience, tes points forts (avec un chiffre) et le poste que tu vises."
        aria-describedby="profil-count" className="input mt-1 h-auto py-2.5 leading-relaxed" />
      <div className="mt-1 flex items-center justify-between gap-2 text-[12px]">
        <span className={cn(state === "ok" ? "text-[#0F7A43]" : state === "empty" ? "text-ink-secondary" : "text-[#B45309]")}>
          {state === "empty" ? `Idéal : ${PROFIL_MIN} à ${PROFIL_MAX} caractères — bonus au score ATS.` : state === "short" ? `Encore ${PROFIL_MIN - n} caractères pour une présentation complète.` : state === "long" ? `Trop long : retire ${n - PROFIL_MAX} caractères.` : "Longueur idéale ✓"}
        </span>
        <span id="profil-count" data-testid="profil-count" className={cn("shrink-0 tabular-nums font-semibold", state === "ok" ? "text-[#0F7A43]" : state === "long" ? "text-danger" : "text-ink-secondary")}>{n} / {PROFIL_MAX}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EEEBF3]"><div className={cn("h-full rounded-full transition-all", state === "ok" ? "bg-[#16A34A]" : state === "long" ? "bg-danger" : "bg-primary")} style={{ width: `${Math.min(100, (n / PROFIL_MAX) * 100)}%` }} /></div>
      <button type="button" onClick={() => setEx((x) => !x)} aria-expanded={ex} data-testid="profil-examples-toggle" className="focus-ring mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg text-[13.5px] font-semibold text-primary-deep"><Lightbulb size={16} /> {ex ? "Masquer les exemples" : "Voir des exemples"}</button>
      {ex && (
        <div className="mt-1 space-y-2">
          {PROFIL_EXEMPLES.map((e, i) => (
            <div key={i} className="rounded-xl border border-[#E8E5EF] bg-surface p-3 text-[13px] leading-relaxed text-ink-body">
              <p>{e}</p>
              <button type="button" onClick={() => onChange(e)} className="focus-ring mt-1.5 inline-flex min-h-[40px] items-center rounded-lg px-2 text-[13px] font-semibold text-primary-deep hover:bg-primary-muted">Utiliser comme base</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Centres d'intérêt : puces, suggestions et saisie libre (8 max). */
export function InteretsField({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState("");
  const full = value.length >= MAX_INTERETS;
  const has = (s: string) => value.some((v) => v.toLowerCase() === s.toLowerCase());
  const add = (raw: string) => {
    const s = raw.trim().replace(/\s+/g, " ").slice(0, 40);
    if (!s || has(s) || full) return;
    onChange([...value, s]);
  };
  return (
    <div data-testid="interets-field">
      <p className="text-[14px] font-semibold sm:text-[13px]">Centres d&apos;intérêt <span className="font-normal text-ink-secondary">(facultatif, {MAX_INTERETS} max)</span></p>
      {value.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2" data-testid="interets-chips">
          {value.map((v) => (
            <li key={v} className="inline-flex items-center gap-1 rounded-full bg-primary-muted py-1 pl-3 pr-1 text-[14px] font-medium text-primary-deep">
              {v}
              <button type="button" onClick={() => onChange(value.filter((x) => x !== v))} aria-label={`Retirer ${v}`} className="focus-ring grid h-8 w-8 place-items-center rounded-full hover:bg-white/70"><X size={14} /></button>
            </li>
          ))}
        </ul>
      )}
      <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); add(text); setText(""); }}>
        <input id="interet-input" value={text} onChange={(e) => setText(e.target.value)} disabled={full} maxLength={40}
          placeholder={full ? "Maximum atteint" : "Ex. : Lecture, Football…"} aria-label="Ajouter un centre d'intérêt"
          onKeyDown={(e) => { if (e.key === ",") { e.preventDefault(); add(text); setText(""); } }}
          className="input h-12 min-w-0 flex-1 sm:h-[38px]" />
        <button type="submit" disabled={full || !text.trim()} data-testid="interet-add" className="focus-ring inline-flex h-12 shrink-0 items-center gap-1 rounded-lg border border-[#DCD8E6] px-3 text-[14px] font-medium text-primary-deep hover:bg-primary-muted disabled:opacity-50 sm:h-[38px]"><Plus size={16} /> Ajouter</button>
      </form>
      <p className="mt-2 text-[12px] text-ink-secondary">Suggestions :</p>
      <div className="mt-1 flex flex-wrap gap-1.5" data-testid="interets-suggestions">
        {INTERETS_SUGGERES.filter((s) => !has(s)).slice(0, 12).map((s) => (
          <button key={s} type="button" onClick={() => add(s)} disabled={full} className="focus-ring inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#DCD8E6] bg-white px-3 text-[13px] text-ink hover:border-primary/60 hover:text-primary-deep disabled:opacity-40"><Plus size={12} /> {s}</button>
        ))}
      </div>
    </div>
  );
}
