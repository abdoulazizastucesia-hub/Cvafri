"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Share2, Clock, Download, FilePlus2, FileText, LayoutTemplate, Loader2, Palette, Pencil, Trash2, X } from "lucide-react";
import { ColorPicker } from "@/components/cv/ColorPicker";
import { ShareCvDialog } from "@/components/share/ShareCvDialog";
import { TemplateGallery } from "@/components/cv/CvDesign";
import { templateInfo, type TemplateId } from "@/lib/cv-templates";
import { colorLabel, cvPalette, normalizeColor } from "@/lib/cv-colors";
import { cn } from "@/lib/cn";

export type CvSummary = { id: string; title: string; mode: "local" | "intl"; updatedAt: string; ats?: number | null; match?: number | null; couleur?: string; template?: TemplateId };

function ago(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "à l'instant";
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
  const d = Math.floor(diff / 86400);
  return d === 1 ? "hier" : `il y a ${d} j`;
}

export function CvList({ cvs, limit }: { cvs: CvSummary[]; limit?: number }) {
  const router = useRouter();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [colors, setColors] = useState<Record<string, string>>({});
  const [colorFor, setColorFor] = useState<string | null>(null);
  const [tplFor, setTplFor] = useState<string | null>(null);
  const [shareFor, setShareFor] = useState<string | null>(null);
  const [tpls, setTpls] = useState<Record<string, TemplateId>>({});
  const tplOf = (cv: CvSummary): TemplateId => tpls[cv.id] ?? cv.template ?? "moderne";
  const pickTemplate = async (cv: CvSummary, t: TemplateId) => {
    setError("");
    const r = await fetch(`/api/cvs/${cv.id}/couleur`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ template: t }) });
    if (r.ok) setTpls((m) => ({ ...m, [cv.id]: t }));
    else if (r.status !== 402) setError("Impossible de changer le modèle. Réessaie.");
  };
  const items = limit ? cvs.slice(0, limit) : cvs;
  const colorOf = (cv: CvSummary) => colors[cv.id] ?? normalizeColor(cv.couleur);

  const remove = async (id: string) => {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/cvs/${id}`, { method: "DELETE" });
    setBusy(false);
    setConfirmId(null);
    if (!res.ok) setError((await res.json().catch(() => ({}))).error ?? "Suppression impossible.");
    router.refresh();
  };

  if (!cvs.length) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-[#DCD3F7] bg-surface-2 px-6 py-10 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-xl bg-primary-tile text-primary-deep"><FilePlus2 size={26} strokeWidth={1.5} /></span>
        <p className="mt-4 text-[15px] font-semibold text-ink">Aucun CV pour le moment</p>
        <p className="mt-1 max-w-xs text-[15px] text-ink-body/80 sm:text-[13px]">Crée ton premier CV guidé en quelques minutes. Il sera enregistré ici.</p>
        <Link href="/dashboard/cv" className="btn-primary mt-5 h-10 px-5">Créer mon premier CV</Link>
      </div>
    );
  }

  return (
    <>
      {error && <p role="alert" className="mb-2 rounded-lg bg-danger/5 px-3 py-2 text-[13px] font-medium text-danger">{error}</p>}
      <ul className="divide-y divide-line" data-testid="cv-list">
        {items.map((cv) => (
          <li key={cv.id} className="flex flex-wrap items-center gap-3 py-4 sm:flex-nowrap sm:gap-4">
            <span className="grid h-12 w-10 shrink-0 place-items-center rounded-lg" data-testid="cv-color-tile" style={{ backgroundColor: colorOf(cv), color: cvPalette(colorOf(cv)).headerText }} title={`Couleur : ${colorLabel(colorOf(cv))}`}><FileText size={18} /></span>
            <div className="min-w-0 flex-1">
              <Link href={`/dashboard/cv?id=${cv.id}`} className="focus-ring block truncate rounded py-[11px] text-[15px] leading-[22px] sm:leading-normal font-semibold text-ink hover:text-primary sm:py-0 sm:text-sm">{cv.title}</Link>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-secondary sm:text-xs">
                <span className="rounded-md bg-primary-muted px-1.5 py-0.5 text-primary">{cv.mode === "intl" ? "International ATS" : "Local Afrique"}</span>
                <span className="rounded-md bg-surface px-1.5 py-0.5 text-ink-body" data-testid="cv-template-label">{templateInfo(tplOf(cv)).label}</span>
                <Clock size={11} /> {ago(cv.updatedAt)}
                {cv.ats != null && <span className="rounded-md bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink-body" title="Dernier score ATS technique">ATS {cv.ats}</span>}
                {cv.match != null && <span className="rounded-md bg-success-bg px-1.5 py-0.5 font-mono text-[11px] text-success-text" title="Dernier score de matching">Match {cv.match}</span>}
              </p>
            </div>
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap sm:gap-1.5">
              <Link href={`/dashboard/cv?id=${cv.id}`} aria-label={`Modifier ${cv.title}`} className="focus-ring inline-flex h-11 min-w-[110px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-2 text-[14px] font-semibold sm:h-9 sm:flex-none sm:text-xs text-white hover:bg-primary-hover">
                <Pencil size={14} className="hidden shrink-0 min-[420px]:block sm:block" /> Ouvrir
              </Link>
              <a href={`/api/cvs/${cv.id}/pdf`} aria-label={`Télécharger ${cv.title} en PDF`} className="focus-ring grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line sm:h-9 sm:w-9 text-primary-deep hover:bg-primary-muted">
                <Download size={15} />
              </a>
              <a href={`/api/cvs/${cv.id}/docx`} aria-label={`Télécharger ${cv.title} en Word`} title="Télécharger en Word (.docx)" className="focus-ring inline-flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-lg border border-line px-3 text-[14px] font-semibold sm:h-9 sm:px-2.5 sm:text-xs text-primary-deep hover:bg-primary-muted"><FileText size={14} /> <span className="hidden min-[480px]:inline sm:inline">Word</span></a>
              <button onClick={() => setColorFor(cv.id)} aria-label={`Changer la couleur de ${cv.title}`} title="Couleur du CV" data-testid="cv-color-btn" className="focus-ring grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line sm:h-9 sm:w-9 text-primary-deep hover:bg-primary-muted">
                <Palette size={15} />
              </button>
              <button onClick={() => setTplFor(cv.id)} aria-label={`Changer le modèle de ${cv.title}`} title="Modèle du CV" data-testid="cv-template-btn" className="focus-ring grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line sm:h-9 sm:w-9 text-primary-deep hover:bg-primary-muted">
                <LayoutTemplate size={15} />
              </button>
              <button onClick={() => setShareFor(cv.id)} aria-label={`Partager ${cv.title}`} title="Partager (lien, WhatsApp)" data-testid="cv-share-btn" className="focus-ring grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line sm:h-9 sm:w-9 text-primary-deep hover:bg-primary-muted">
                <Share2 size={15} />
              </button>
              <button onClick={() => setConfirmId(cv.id)} aria-label={`Supprimer ${cv.title}`} className="focus-ring grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line sm:h-9 sm:w-9 text-ink-secondary hover:border-danger/40 hover:bg-danger/5 hover:text-danger">
                <Trash2 size={15} />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {colorFor && (
          <ColorDialog
            key={colorFor}
            cv={items.find((c) => c.id === colorFor)!}
            value={colorOf(items.find((c) => c.id === colorFor)!)}
            onSaved={(hex) => setColors((m) => ({ ...m, [colorFor]: hex }))}
            onClose={() => setColorFor(null)}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {shareFor && <ShareCvDialog key={shareFor} cvId={shareFor} title={items.find((c) => c.id === shareFor)?.title ?? ""} onClose={() => setShareFor(null)} />}
      </AnimatePresence>
      {tplFor && (() => { const cv = items.find((c) => c.id === tplFor)!; return (
        <TemplateGallery open onClose={() => setTplFor(null)} value={tplOf(cv)} onChange={(t) => void pickTemplate(cv, t)} mode={cv.mode} couleur={colorOf(cv)} />
      ); })()}
      <AnimatePresence>
        {confirmId && (
          <motion.div className="fixed inset-0 z-[60] sheet-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div role="alertdialog" aria-modal="true" aria-labelledby="del-title" initial={{ y: 30, opacity: 0.6 }} animate={{ y: 0, opacity: 1 }} className="sheet-panel p-6 sm:max-w-sm">
              <p id="del-title" className="text-lg font-bold text-ink">Supprimer ce CV ?</p>
              <p className="mt-1 text-sm text-ink-body/80">Cette action est définitive.</p>
              <div className="mt-6 flex justify-end gap-2">
                <button onClick={() => setConfirmId(null)} className="focus-ring h-10 rounded-lg border border-line px-4 text-sm font-medium hover:bg-surface">Annuler</button>
                <button onClick={() => remove(confirmId)} disabled={busy} className={cn("focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-danger px-4 text-sm font-semibold text-white hover:bg-danger/90 disabled:opacity-60")}>
                  {busy && <Loader2 size={15} className="animate-spin" />} Supprimer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Choix de la couleur d'un CV avant téléchargement (enregistrée immédiatement). */
function ColorDialog({ cv, value, onSaved, onClose }: { cv: CvSummary; value: string; onSaved: (hex: string) => void; onClose: () => void }) {
  const [hex, setHex] = useState(value);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const timer = useRef<number | undefined>(undefined);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    box.current?.querySelector<HTMLElement>("[role=radio][aria-checked=true], [role=radio]")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  const change = (h: string) => {
    setHex(h);
    setState("saving");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      const r = await fetch(`/api/cvs/${cv.id}/couleur`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ couleur: h }) });
      if (r.ok) { onSaved(h); setState("saved"); } else setState("error");
    }, 300);
  };
  const pal = cvPalette(hex);
  return (
    <motion.div className="fixed inset-0 z-[60] sheet-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div ref={box} role="dialog" aria-modal="true" aria-labelledby="color-title" data-testid="cv-color-dialog" initial={{ y: 30, opacity: 0.6 }} animate={{ y: 0, opacity: 1 }} className="sheet-panel p-5 sm:max-w-md">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p id="color-title" className="text-lg font-bold text-ink">Couleur du CV</p>
            <p className="truncate text-[13px] text-ink-secondary">{cv.title}</p>
          </div>
          <button onClick={onClose} aria-label="Fermer" className="focus-ring grid h-8 w-8 place-items-center rounded-md text-ink-secondary hover:bg-surface"><X size={16} /></button>
        </div>
        <div className="mt-3 overflow-hidden rounded-xl border border-[#EEEBF3]">
          <div className="px-4 py-3 text-center transition-colors" style={{ backgroundColor: pal.header, color: pal.headerText }} data-testid="cv-color-sample">
            <p className="text-[14px] font-semibold uppercase tracking-wide">Aperçu de l&apos;en-tête</p>
          </div>
          <p className="px-4 py-2 text-[12px] font-bold uppercase tracking-wide" style={{ color: pal.heading }}>Expériences professionnelles</p>
        </div>
        <div className="mt-3"><ColorPicker value={hex} onChange={change} compact idPrefix={`list-color-${cv.id}`} /></div>
        <p className="mt-2 h-4 text-[12px] text-ink-secondary" role="status" data-testid="cv-color-state">
          {state === "saving" ? "Enregistrement…" : state === "saved" ? "Couleur enregistrée." : state === "error" ? "Enregistrement impossible, réessaie." : ""}
        </p>
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          <a href={`/api/cvs/${cv.id}/pdf`} aria-disabled={state === "saving"} className={cn("focus-ring inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover", state === "saving" && "pointer-events-none opacity-60")}><Download size={15} /> PDF</a>
          <a href={`/api/cvs/${cv.id}/docx`} aria-disabled={state === "saving"} className={cn("focus-ring inline-flex h-10 items-center gap-1.5 rounded-lg border border-line px-4 text-sm font-semibold text-primary-deep hover:bg-primary-muted", state === "saving" && "pointer-events-none opacity-60")}><FileText size={15} /> Word</a>
          <button onClick={onClose} className="focus-ring h-10 rounded-lg border border-line px-4 text-sm font-medium hover:bg-surface">Terminé</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
