"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Link2, Loader2, Trash2, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/support/WhatsAppIcon";
import { cn } from "@/lib/cn";

type Share = { id: string; path: string; expiresAt: string | null; createdAt: string; views: number };
const EXPIRY = [
  { v: 7, l: "7 jours" },
  { v: 30, l: "30 jours" },
  { v: 90, l: "90 jours" },
  { v: 0, l: "Sans limite" },
];
const d = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });

/** Partage d'un CV : lien public en lecture seule (révocable, expiration au choix) + partage WhatsApp. */
export function ShareCvDialog({ cvId, title, onClose }: { cvId: string; title: string; onClose: () => void }) {
  const [shares, setShares] = useState<Share[] | null>(null);
  const [days, setDays] = useState(30);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const abs = (p: string) => `${window.location.origin}${p}`;

  useEffect(() => {
    fetch(`/api/cvs/${cvId}/share`).then((r) => r.json()).then((j) => setShares(j.shares ?? [])).catch(() => setShares([]));
  }, [cvId]);

  const create = async () => {
    setBusy(true); setErr("");
    const r = await fetch(`/api/cvs/${cvId}/share`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ expiresInDays: days }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.ok && j.share) setShares((s) => [j.share, ...(s ?? [])]);
    else setErr(j.error ?? "Création du lien impossible.");
  };
  const revoke = async (id: string) => {
    const r = await fetch(`/api/shares/${id}`, { method: "DELETE" });
    if (r.ok) setShares((s) => (s ?? []).filter((x) => x.id !== id));
    else setErr("Désactivation impossible. Réessaie.");
  };
  const copy = async (s: Share) => {
    try { await navigator.clipboard.writeText(abs(s.path)); setCopied(s.id); setTimeout(() => setCopied(null), 2000); } catch { /* indisponible */ }
  };
  const wa = (s: Share) => `https://wa.me/?text=${encodeURIComponent(`Bonjour, voici mon CV : ${abs(s.path)}`)}`;

  return (
    <motion.div className="fixed inset-0 z-[60] sheet-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="share-title" data-testid="share-dialog" initial={{ y: 30, opacity: 0.6 }} animate={{ y: 0, opacity: 1 }} className="sheet-panel max-h-[90dvh] overflow-y-auto p-5 sm:max-w-md">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p id="share-title" className="text-lg font-bold text-ink">Partager mon CV</p>
            <p className="truncate text-[13px] text-ink-secondary">{title}</p>
          </div>
          <button onClick={onClose} aria-label="Fermer" className="focus-ring grid h-11 w-11 place-items-center rounded-md text-ink-secondary hover:bg-surface"><X size={18} /></button>
        </div>
        <p className="mt-3 text-[13.5px] text-ink-body">Toute personne qui a le lien peut <b>voir</b> ce CV (lecture seule, non référencé sur Google). Tu peux le désactiver à tout moment.</p>
        <fieldset className="mt-4">
          <legend className="text-[13px] font-semibold text-ink">Validité du lien</legend>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {EXPIRY.map((e) => (
              <button key={e.v} type="button" aria-pressed={days === e.v} onClick={() => setDays(e.v)} data-testid={`share-exp-${e.v}`}
                className={cn("focus-ring h-11 rounded-xl text-[13px] font-semibold", days === e.v ? "bg-primary text-white" : "bg-surface text-ink-body hover:bg-primary-muted")}>{e.l}</button>
            ))}
          </div>
        </fieldset>
        <button type="button" onClick={create} disabled={busy} data-testid="share-create" className="btn-primary mt-4 h-11 w-full justify-center gap-2">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Link2 size={16} />} Créer un lien de partage
        </button>
        {err && <p role="alert" className="mt-2 text-[13px] font-medium text-danger">{err}</p>}
        <div className="mt-5">
          <p className="text-[13px] font-semibold text-ink">Liens actifs</p>
          {shares === null ? <p className="mt-2 text-[13px] text-ink-secondary">Chargement…</p> : shares.length === 0 ? <p className="mt-2 text-[13px] text-ink-secondary">Aucun lien actif.</p> : (
            <ul className="mt-2 space-y-2" data-testid="share-list">
              {shares.map((s) => (
                <li key={s.id} className="rounded-xl border border-line p-3" data-testid="share-item">
                  <p className="break-all font-mono text-[12.5px] text-ink-body" data-testid="share-url">{abs(s.path)}</p>
                  <p className="mt-1 text-[12px] text-ink-secondary">{s.expiresAt ? `Expire le ${d(s.expiresAt)}` : "Sans expiration"} · {s.views} vue{s.views > 1 ? "s" : ""}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <a href={wa(s)} target="_blank" rel="noopener noreferrer" data-testid="share-whatsapp" className="focus-ring inline-flex h-11 items-center gap-1.5 rounded-lg bg-[#1FAF55] px-3 text-[13px] font-semibold text-white hover:bg-[#199a4a]"><WhatsAppIcon size={16} /> WhatsApp</a>
                    <button type="button" onClick={() => copy(s)} className="focus-ring inline-flex h-11 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] font-semibold text-primary-deep hover:bg-primary-muted">{copied === s.id ? <Check size={15} /> : <Copy size={15} />} {copied === s.id ? "Copié" : "Copier"}</button>
                    <button type="button" onClick={() => revoke(s.id)} data-testid="share-revoke" className="focus-ring inline-flex h-11 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] font-semibold text-ink-secondary hover:border-danger/40 hover:text-danger"><Trash2 size={15} /> Désactiver</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
