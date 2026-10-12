"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, Briefcase, Building2, Check, ChevronDown, GraduationCap, Languages, MapPin, Medal, Pencil, Plus, School, Star, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { DatePicker } from "@/components/ui/DatePicker";
import {
  A_CE_JOUR, CECR, LANGUES_SUGGEREES, NIVEAUX_FORMATION, NIVEAUX_LANGUE, SERIES_BAC,
  formatPeriod, formationTitle, langueDots, newExperience, newFormation, newLangue,
  type Experience, type Formation, type Langue,
} from "./types";
import type { CvErrors } from "./validate";

/* ---------- briques communes ---------- */

/** Astérisque rouge des champs obligatoires (lu « obligatoire » par les lecteurs d'écran). */
export function ReqMark() {
  return <><span aria-hidden="true" className="ml-0.5 font-bold text-danger">*</span><span className="sr-only"> (obligatoire)</span></>;
}

/** Message d'erreur sous un champ. */
export function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return <p id={`${id}-err`} data-field-error={id} className="mt-1 text-xs font-medium text-danger">{msg}</p>;
}

/** Erreur au niveau d'une liste (ex. « Ajoute au moins une formation »). */
export function ListError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return <p id={`${id}-err`} role="alert" data-list-error={id} tabIndex={-1} className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2.5 text-[13px] font-medium text-danger outline-none">{msg}</p>;
}

function Label({ htmlFor, children, required }: { htmlFor: string; children: React.ReactNode; required?: boolean }) {
  return <label htmlFor={htmlFor} className="text-[13px] font-semibold">{children}{required && <ReqMark />}</label>;
}

const errCls = "border-danger focus:border-danger focus:ring-danger/15";

function TextField({ id, label, value, onChange, placeholder, list, required, error }: { id: string; label: string; value: string; onChange: (v: string) => void; placeholder?: string; list?: string; required?: boolean; error?: string }) {
  return (
    <div className="min-w-0">
      <Label htmlFor={id} required={required}>{label}</Label>
      <input id={id} list={list} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-required={required || undefined} aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-err` : undefined} className={cn("input mt-1 h-12 sm:h-[38px]", error && errCls)} />
      <FieldError id={id} msg={error} />
    </div>
  );
}

const hasErr = (errors: CvErrors | undefined, prefix: string) => !!errors && Object.keys(errors).some((k) => k.startsWith(prefix));

function Toggle({ id, checked, onChange, label }: { id: string; checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label htmlFor={id} className="inline-flex cursor-pointer select-none items-center gap-2.5 text-[13px] font-medium text-ink">
      <span className="relative">
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="block h-[22px] w-[40px] rounded-full bg-[#E1DCEE] transition-colors peer-checked:bg-primary peer-focus-visible:ring-4 peer-focus-visible:ring-primary/25" />
        <span className="absolute left-[3px] top-[3px] h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-[18px]" />
      </span>
      {label}
    </label>
  );
}

function DateRange({ prefix, value, onChange, labels = ["Début", "Fin"], errors }: {
  prefix: string;
  value: { debut: string; fin: string; enCours: boolean };
  onChange: (patch: Partial<{ debut: string; fin: string; enCours: boolean }>) => void;
  labels?: [string, string];
  errors?: CvErrors;
}) {
  const eD = errors?.[`${prefix}-debut`];
  const eF = value.enCours ? undefined : errors?.[`${prefix}-fin`];
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor={`${prefix}-debut`} required>{labels[0]}</Label>
          <DatePicker id={`${prefix}-debut`} value={value.debut} onChange={(v) => onChange({ debut: v })} placeholder="Mois / année" invalid={!!eD} describedBy={eD ? `${prefix}-debut-err` : undefined} />
          <FieldError id={`${prefix}-debut`} msg={eD} />
        </div>
        <div>
          <Label htmlFor={`${prefix}-fin`} required={!value.enCours}>{labels[1]}</Label>
          <DatePicker id={`${prefix}-fin`} value={value.fin} onChange={(v) => onChange({ fin: v })} disabled={value.enCours} disabledLabel={A_CE_JOUR} placeholder="Mois / année" invalid={!!eF} describedBy={eF ? `${prefix}-fin-err` : undefined} />
          <FieldError id={`${prefix}-fin`} msg={eF} />
        </div>
      </div>
      <div className="mt-2.5">
        <Toggle id={`${prefix}-encours`} checked={value.enCours} onChange={(v) => onChange({ enCours: v, ...(v ? { fin: "" } : {}) })} label="En cours / À ce jour" />
      </div>
    </div>
  );
}

function EntryCard({ index, total, open, title, subtitle, icon: Icon, onToggle, onUp, onDown, onDelete, children, kind, invalid }: {
  index: number; total: number; open: boolean; title: string; subtitle: string; icon: typeof Briefcase; kind: string; invalid?: boolean;
  onToggle: () => void; onUp: () => void; onDown: () => void; onDelete: () => void; children: React.ReactNode;
}) {
  const [confirm, setConfirm] = useState(false);
  return (
    <motion.li layout transition={{ duration: 0.25 }} data-testid={`${kind}-card`} data-invalid={invalid || undefined} className={cn("rounded-xl border bg-white transition-shadow", invalid ? "border-danger/60" : open ? "border-primary/50 shadow-[0_6px_24px_-12px_rgba(98,54,232,0.45)]" : "border-[#E8E5EF]")}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 p-3 sm:flex-nowrap">
        <span className="hidden h-10 w-10 shrink-0 sm:grid place-items-center rounded-lg bg-primary-tile text-primary-deep"><Icon size={19} strokeWidth={1.6} /></span>
        <button type="button" onClick={onToggle} className="focus-ring min-h-[44px] min-w-0 flex-1 basis-[60%] rounded text-left sm:min-h-0 sm:basis-auto" aria-expanded={open}>
          <span className="block truncate text-[15px] font-semibold text-ink sm:text-[14px]">{title}</span>
          <span className={cn("block truncate text-[13px] sm:text-[12px]", invalid ? "font-medium text-danger" : "text-ink-secondary")}>{invalid ? "Champs obligatoires à compléter" : subtitle}</span>
        </button>
        <div className="flex w-full shrink-0 items-center justify-end gap-1.5 sm:w-auto sm:gap-1">
          <IconBtn label="Monter" onClick={onUp} disabled={index === 0}><ArrowUp size={15} /></IconBtn>
          <IconBtn label="Descendre" onClick={onDown} disabled={index === total - 1}><ArrowDown size={15} /></IconBtn>
          <IconBtn label={open ? "Replier" : "Modifier"} onClick={onToggle}>{open ? <ChevronDown size={15} className="rotate-180" /> : <Pencil size={14} />}</IconBtn>
          {confirm ? (
            <span className="ml-1 inline-flex items-center gap-1 rounded-lg bg-danger/5 px-1.5 py-1 text-[14px] font-semibold text-danger sm:text-[11.5px]">
              Supprimer ?
              <button type="button" onClick={onDelete} className="focus-ring min-h-[40px] rounded bg-danger px-3 py-0.5 text-white sm:min-h-0 sm:px-1.5">Oui</button>
              <button type="button" onClick={() => setConfirm(false)} className="focus-ring min-h-[40px] rounded px-3 py-0.5 text-ink-secondary hover:bg-white sm:min-h-0 sm:px-1.5">Non</button>
            </span>
          ) : (
            <IconBtn label="Supprimer" onClick={() => setConfirm(true)} danger><Trash2 size={14} /></IconBtn>
          )}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-visible">
            <div className="space-y-3 border-t border-[#EEEBF3] p-3 pt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

function IconBtn({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className={cn("focus-ring grid h-11 w-11 place-items-center rounded-lg border sm:h-8 sm:w-8 border-[#E6E2EF] text-ink-secondary transition-colors disabled:cursor-not-allowed disabled:opacity-35", danger ? "hover:border-danger/40 hover:bg-danger/5 hover:text-danger" : "hover:bg-primary-muted hover:text-primary")}>
      {children}
    </button>
  );
}

function AddButton({ onClick, children, testId }: { onClick: () => void; children: React.ReactNode; testId: string }) {
  return (
    <button type="button" onClick={onClick} data-testid={testId} className="focus-ring flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#D9CFFA] bg-primary-tile/60 text-[14px] font-semibold text-primary transition-colors hover:border-primary hover:bg-primary-muted">
      <Plus size={18} /> {children}
    </button>
  );
}

function move<T>(list: T[], i: number, d: number): T[] {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const out = [...list];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

/* ---------- Expériences ---------- */

export function ExperiencesEditor({ value, onChange, errors, sansExperience = false, onSansExperience }: { value: Experience[]; onChange: (v: Experience[]) => void; errors?: CvErrors; sansExperience?: boolean; onSansExperience?: (v: boolean) => void }) {
  const [openId, setOpenId] = useState<string | null>(value.length === 1 ? value[0].id : null);
  const patch = (i: number, p: Partial<Experience>) => onChange(value.map((e, k) => (k === i ? { ...e, ...p } : e)));
  const add = () => { const e = newExperience(); onChange([...value, e]); setOpenId(e.id); };
  return (
    <div className="space-y-3">
      <ListError id="experiences" msg={errors?.experiences} />
      {value.length === 0 && (
        <div className="space-y-2.5 rounded-lg bg-surface-2 px-3 py-3">
          <p className="text-[13px] text-ink-body/80">Aucune expérience pour l&apos;instant. Ajoute tes emplois, stages, bénévolats… dans l&apos;ordre que tu veux afficher.</p>
          {onSansExperience && <Toggle id="sans-experience" checked={sansExperience} onChange={onSansExperience} label="Pas encore d'expérience (étudiant, premier emploi)" />}
          {sansExperience && <p className="text-[12.5px] text-primary-deep">Parfait pour un premier CV : mets en avant ta formation, tes stages académiques, tes projets et tes compétences.</p>}
        </div>
      )}
      <ul className="space-y-2.5">
        {value.map((e, i) => (
          <EntryCard
            key={e.id} kind="experience" index={i} total={value.length} open={openId === e.id || hasErr(errors, `exp-${i}-`)} invalid={hasErr(errors, `exp-${i}-`)} icon={Briefcase}
            title={e.poste || "Nouvelle expérience"} subtitle={[e.entreprise, formatPeriod(e, true)].filter(Boolean).join(" · ") || "À compléter"}
            onToggle={() => setOpenId(openId === e.id ? null : e.id)}
            onUp={() => onChange(move(value, i, -1))} onDown={() => onChange(move(value, i, 1))}
            onDelete={() => onChange(value.filter((x) => x.id !== e.id))}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField id={`exp-${i}-poste`} label="Intitulé du poste" required error={errors?.[`exp-${i}-poste`]} value={e.poste} onChange={(v) => patch(i, { poste: v })} placeholder="Ex. : Assistant comptable" />
              <TextField id={`exp-${i}-entreprise`} label="Entreprise / organisation" required error={errors?.[`exp-${i}-entreprise`]} value={e.entreprise} onChange={(v) => patch(i, { entreprise: v })} placeholder="Ex. : Coris Bank International" />
            </div>
            <TextField id={`exp-${i}-lieu`} label="Ville, Pays" value={e.lieu} onChange={(v) => patch(i, { lieu: v })} placeholder="Ex. : Ouagadougou, Burkina Faso" />
            <DateRange prefix={`exp-${i}`} value={e} onChange={(p) => patch(i, p)} errors={errors} />
            <div>
              <Label htmlFor={`exp-${i}-missions`}>Missions et réalisations <span className="font-normal text-ink-secondary">(une par ligne → puces)</span></Label>
              <textarea id={`exp-${i}-missions`} rows={4} value={e.missions} onChange={(ev) => patch(i, { missions: ev.target.value })} placeholder={"Ex. : Saisie de 300 écritures par mois\nRapprochements bancaires hebdomadaires"} className="input mt-1 h-auto py-2.5" />
            </div>
          </EntryCard>
        ))}
      </ul>
      <AddButton onClick={add} testId="add-experience">Ajouter une expérience</AddButton>
    </div>
  );
}

/* ---------- Formations ---------- */

const MENTIONS = ["Passable", "Assez bien", "Bien", "Très bien", "Excellent", "Félicitations du jury"];

export function FormationsEditor({ value, onChange, errors }: { value: Formation[]; onChange: (v: Formation[]) => void; errors?: CvErrors }) {
  const [openId, setOpenId] = useState<string | null>(value.length === 1 ? value[0].id : null);
  const patch = (i: number, p: Partial<Formation>) => onChange(value.map((f, k) => (k === i ? { ...f, ...p } : f)));
  const add = () => { const f = newFormation(); onChange([...value, f]); setOpenId(f.id); };
  return (
    <div className="space-y-3">
      <ListError id="formations" msg={errors?.formations} />
      {value.length === 0 && <p className="rounded-lg bg-surface-2 px-3 py-2.5 text-[13px] text-ink-body/80">Ajoute tes diplômes et certifications. Ils seront affichés du plus récent au plus ancien.</p>}
      <datalist id="dl-series">{SERIES_BAC.map((s) => <option key={s} value={s} />)}</datalist>
      <datalist id="dl-mentions">{MENTIONS.map((s) => <option key={s} value={s} />)}</datalist>
      <ul className="space-y-2.5">
        {value.map((f, i) => (
          <EntryCard
            key={f.id} kind="formation" index={i} total={value.length} open={openId === f.id || hasErr(errors, `form-${i}-`)} invalid={hasErr(errors, `form-${i}-`)} icon={GraduationCap}
            title={formationTitle(f) || "Nouvelle formation"} subtitle={[f.etablissement, formatPeriod(f, true)].filter(Boolean).join(" · ") || "À compléter"}
            onToggle={() => setOpenId(openId === f.id ? null : f.id)}
            onUp={() => onChange(move(value, i, -1))} onDown={() => onChange(move(value, i, 1))}
            onDelete={() => onChange(value.filter((x) => x.id !== f.id))}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor={`form-${i}-niveau`} required>Niveau</Label>
                <select id={`form-${i}-niveau`} value={f.niveau} onChange={(e) => patch(i, { niveau: e.target.value as Formation["niveau"] })} aria-required="true" aria-invalid={!!errors?.[`form-${i}-niveau`] || undefined} aria-describedby={errors?.[`form-${i}-niveau`] ? `form-${i}-niveau-err` : undefined} className={cn("input mt-1 h-12 sm:h-[38px] py-0", errors?.[`form-${i}-niveau`] && errCls)}>
                  <option value="">Choisir…</option>
                  {NIVEAUX_FORMATION.map((n) => <option key={n} value={n}>{n === "BAC" ? "BAC (série)" : n}</option>)}
                </select>
                <FieldError id={`form-${i}-niveau`} msg={errors?.[`form-${i}-niveau`]} />
              </div>
              {f.niveau === "BAC" ? (
                <TextField id={`form-${i}-serie`} label="Série du BAC" value={f.serie} onChange={(v) => patch(i, { serie: v })} placeholder="Ex. : D, G2, A4" list="dl-series" />
              ) : (
                <TextField id={`form-${i}-mention`} label="Mention" value={f.mention} onChange={(v) => patch(i, { mention: v })} placeholder="Ex. : Bien" list="dl-mentions" />
              )}
            </div>
            <TextField id={`form-${i}-diplome`} label="Intitulé du diplôme" value={f.diplome} onChange={(v) => patch(i, { diplome: v })} placeholder="Ex. : Licence en Gestion des entreprises" />
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField id={`form-${i}-etablissement`} label="Établissement" required error={errors?.[`form-${i}-etablissement`]} value={f.etablissement} onChange={(v) => patch(i, { etablissement: v })} placeholder="Ex. : Université Joseph Ki-Zerbo" />
              <TextField id={`form-${i}-ville`} label="Ville" value={f.ville} onChange={(v) => patch(i, { ville: v })} placeholder="Ex. : Ouagadougou" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField id={`form-${i}-specialite`} label="Spécialité" value={f.specialite} onChange={(v) => patch(i, { specialite: v })} placeholder="Ex. : Finance et comptabilité" />
              {f.niveau === "BAC" && <TextField id={`form-${i}-mention`} label="Mention" value={f.mention} onChange={(v) => patch(i, { mention: v })} placeholder="Ex. : Assez bien" list="dl-mentions" />}
            </div>
            <DateRange prefix={`form-${i}`} value={f} onChange={(p) => patch(i, p)} labels={["Début", "Fin / obtention"]} errors={errors} />
          </EntryCard>
        ))}
      </ul>
      <AddButton onClick={add} testId="add-formation">Ajouter une formation</AddButton>
    </div>
  );
}

/* ---------- Langues ---------- */

export function LevelDots({ n, className, on, off }: { n: number; className?: string; on?: string; off?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-[3px]", className)} aria-label={`Niveau ${n} sur 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} data-dot={i < n ? "on" : "off"} style={on ? { backgroundColor: i < n ? on : off } : undefined} className={cn("h-[7px] w-[7px] rounded-full", !on && (i < n ? "bg-primary" : "bg-[#E4DEFA]"))} />
      ))}
    </span>
  );
}

export function LanguesEditor({ value, onChange, errors }: { value: Langue[]; onChange: (v: Langue[]) => void; errors?: CvErrors }) {
  const patch = (i: number, p: Partial<Langue>) => onChange(value.map((l, k) => (k === i ? { ...l, ...p } : l)));
  const names = new Set(value.map((l) => l.nom.trim().toLowerCase()));
  const quick = LANGUES_SUGGEREES.slice(0, 8).filter((n) => !names.has(n.toLowerCase()));
  return (
    <div className="space-y-3">
      <ListError id="langues" msg={errors?.langues} />
      <datalist id="dl-langues">{LANGUES_SUGGEREES.map((s) => <option key={s} value={s} />)}</datalist>
      {quick.length > 0 && (
        <div>
          <p className="text-[12px] font-medium text-ink-secondary">Ajout rapide</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {quick.map((n) => (
              <button key={n} type="button" onClick={() => onChange([...value, newLangue(n)])} className="focus-ring inline-flex items-center gap-1 rounded-full border border-[#E2DAFB] bg-primary-tile px-2.5 py-1 text-[12.5px] font-medium text-primary-deep hover:border-primary hover:bg-primary-muted">
                <Plus size={12} /> {n}
              </button>
            ))}
          </div>
        </div>
      )}
      <ul className="space-y-2.5">
        <AnimatePresence initial={false}>
          {value.map((l, i) => (
            <motion.li key={l.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} data-testid="langue-row" className="rounded-xl border border-[#E8E5EF] bg-white p-3">
              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <TextField id={`lang-${i}-nom`} label="Langue" required error={errors?.[`lang-${i}-nom`]} value={l.nom} onChange={(v) => patch(i, { nom: v })} placeholder="Ex. : Mooré" list="dl-langues" />
                </div>
                <IconBtn label="Monter" onClick={() => onChange(move(value, i, -1))} disabled={i === 0}><ArrowUp size={15} /></IconBtn>
                <IconBtn label="Supprimer la langue" onClick={() => onChange(value.filter((x) => x.id !== l.id))} danger><Trash2 size={14} /></IconBtn>
              </div>
              <div className="mt-2.5 grid grid-cols-[1fr_110px] gap-2">
                <div>
                  <Label htmlFor={`lang-${i}-niveau`} required>Niveau</Label>
                  <select id={`lang-${i}-niveau`} aria-required="true" value={l.niveau} onChange={(e) => patch(i, { niveau: e.target.value as Langue["niveau"] })} className="input mt-1 h-12 sm:h-[38px] py-0">
                    {NIVEAUX_LANGUE.map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div>
                  <Label htmlFor={`lang-${i}-cecr`}>CECR <span className="font-normal text-ink-secondary">(option)</span></Label>
                  <select id={`lang-${i}-cecr`} value={l.cecr} onChange={(e) => patch(i, { cecr: e.target.value as Langue["cecr"] })} className="input mt-1 h-12 sm:h-[38px] py-0">
                    <option value="">—</option>
                    {CECR.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2 text-[12px] text-ink-secondary"><LevelDots n={langueDots(l)} /> Aperçu du niveau</div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <AddButton onClick={() => onChange([...value, newLangue()])} testId="add-langue">Ajouter une langue</AddButton>
    </div>
  );
}

export const EditorIcons = { Briefcase, Building2, Check, GraduationCap, Languages, MapPin, Medal, School, Star };
