"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Download, FilePlus2, FileText, Loader2, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";

export type CvSummary = { id: string; title: string; mode: "local" | "intl"; updatedAt: string; ats?: number | null; match?: number | null };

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
  const items = limit ? cvs.slice(0, limit) : cvs;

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
        <p className="mt-1 max-w-xs text-[13px] text-ink-body/80">Crée ton premier CV guidé en quelques minutes. Il sera enregistré ici.</p>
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
            <span className="grid h-12 w-10 shrink-0 place-items-center rounded-lg bg-primary-tile text-primary"><FileText size={18} /></span>
            <div className="min-w-0 flex-1">
              <Link href={`/dashboard/cv?id=${cv.id}`} className="focus-ring block truncate rounded text-sm font-semibold text-ink hover:text-primary">{cv.title}</Link>
              <p className="mt-0.5 flex items-center gap-2 text-xs text-ink-secondary">
                <span className="rounded-md bg-primary-muted px-1.5 py-0.5 text-primary">{cv.mode === "intl" ? "International ATS" : "Local Afrique"}</span>
                <Clock size={11} /> {ago(cv.updatedAt)}
                {cv.ats != null && <span className="rounded-md bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink-body" title="Dernier score ATS technique">ATS {cv.ats}</span>}
                {cv.match != null && <span className="rounded-md bg-success-bg px-1.5 py-0.5 font-mono text-[11px] text-success-text" title="Dernier score de matching">Match {cv.match}</span>}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Link href={`/dashboard/cv?id=${cv.id}`} aria-label={`Modifier ${cv.title}`} className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white hover:bg-primary-hover">
                <Pencil size={14} /> Ouvrir
              </Link>
              <a href={`/api/cvs/${cv.id}/pdf`} aria-label={`Télécharger ${cv.title} en PDF`} className="focus-ring grid h-9 w-9 place-items-center rounded-lg border border-line text-primary-deep hover:bg-primary-muted">
                <Download size={15} />
              </a>
              <a href={`/api/cvs/${cv.id}/docx`} aria-label={`Télécharger ${cv.title} en Word`} title="Télécharger en Word (.docx)" className="focus-ring inline-flex h-9 items-center gap-1 rounded-lg border border-line px-2.5 text-xs font-semibold text-primary-deep hover:bg-primary-muted"><FileText size={14} /> Word</a>
              <button onClick={() => setConfirmId(cv.id)} aria-label={`Supprimer ${cv.title}`} className="focus-ring grid h-9 w-9 place-items-center rounded-lg border border-line text-ink-secondary hover:border-danger/40 hover:bg-danger/5 hover:text-danger">
                <Trash2 size={15} />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {confirmId && (
          <motion.div className="fixed inset-0 z-[60] grid place-items-center bg-dark/40 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div role="alertdialog" aria-modal="true" aria-labelledby="del-title" initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-card">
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
