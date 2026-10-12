"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Loader2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/* ---------- Toasts ---------- */
type Toast = { id: number; kind: "ok" | "err"; msg: string };
const ToastCtx = createContext<(kind: Toast["kind"], msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((kind: Toast["kind"], msg: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, kind, msg }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div data-testid="toasts" className="pointer-events-none fixed bottom-[calc(96px+env(safe-area-inset-bottom))] left-1/2 z-[80] flex w-[calc(100vw-24px)] max-w-md -translate-x-1/2 flex-col items-center gap-2 lg:bottom-6">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} role="status" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }}
              className={cn("pointer-events-auto flex items-center gap-2 rounded-xl px-4 py-3 text-[15px] font-medium text-white shadow-card sm:text-sm", t.kind === "ok" ? "bg-dark" : "bg-danger")}>
              {t.kind === "ok" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />} {t.msg}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Requêtes JSON ---------- */
export async function api<T = unknown>(url: string, init?: { method?: string; body?: unknown }): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const res = await fetch(url, { method: init?.method ?? "GET", headers: init?.body !== undefined ? { "Content-Type": "application/json" } : undefined, body: init?.body !== undefined ? JSON.stringify(init.body) : undefined });
    const json = await res.json().catch(() => ({}));
    if (res.status === 401) { window.location.assign("/connexion"); return { ok: false, error: "Session expirée." }; }
    if (!res.ok) return { ok: false, error: json.error ?? "Une erreur est survenue." };
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, error: "Connexion impossible. Vérifie ton réseau." };
  }
}

/** Télécharge un PDF produit par une route POST/GET, sous forme de fichier. */
export async function downloadPdf(url: string, fallbackName: string, body?: unknown): Promise<string | null> {
  try {
    const res = await fetch(url, body === undefined ? undefined : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) return (await res.json().catch(() => ({}))).error ?? "Export impossible.";
    const blob = await res.blob();
    const name = fileNameFrom(res.headers.get("Content-Disposition"), fallbackName);
    saveBlob(blob, name);
    return null;
  } catch {
    return "Connexion impossible. Vérifie ton réseau.";
  }
}

/** Nom de fichier d'un en-tête Content-Disposition (filename* UTF-8 prioritaire). */
export function fileNameFrom(cd: string | null, fallback: string) {
  const star = /filename\*=UTF-8''([^;]+)/i.exec(cd ?? "")?.[1];
  if (star) { try { return decodeURIComponent(star); } catch { /* repli */ } }
  return /filename="([^"]+)"/.exec(cd ?? "")?.[1] ?? fallback;
}
/** Téléchargement générique (PDF, Word…). */
export const downloadFile = (url: string, fallbackName: string, body?: unknown) => downloadPdf(url, fallbackName, body);

export function saveBlob(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export const downloadText = (text: string, name: string) => saveBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), name);

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export const fileSafe = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "document";

/* ---------- Briques visuelles ---------- */
export function Card({ children, className, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return <section {...rest} className={cn("min-w-0 rounded-[14px] border border-[#EEEBF3] bg-white p-4 shadow-[0_2px_10px_rgba(15,18,56,0.04)] sm:p-6", className)}>{children}</section>;
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-[#DCD3F7] bg-surface-2 px-6 py-10 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-xl bg-primary-tile text-primary-deep"><Icon size={26} strokeWidth={1.5} /></span>
      <p className="mt-4 text-[15px] font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-[15px] text-ink-body/80 sm:text-[13px]">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Btn({ children, variant = "primary", loading, className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" | "soft"; loading?: boolean }) {
  return (
    <button
      {...rest}
      disabled={rest.disabled || loading}
      className={cn(
        "focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-[15px] font-medium transition-colors sm:h-10 sm:text-[14px] disabled:cursor-not-allowed disabled:opacity-60",
        variant === "primary" && "bg-primary text-white shadow-glow hover:bg-primary-hover",
        variant === "ghost" && "border border-primary/50 bg-white text-primary-deep hover:bg-primary-muted",
        variant === "soft" && "bg-primary-muted text-primary hover:bg-primary hover:text-white",
        variant === "danger" && "bg-danger text-white hover:bg-danger/90",
        className
      )}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

export function ConfirmDialog({ open, title, text, confirmLabel = "Supprimer", onCancel, onConfirm, busy }: { open: boolean; title: string; text: string; confirmLabel?: string; onCancel: () => void; onConfirm: () => void; busy?: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-end justify-center bg-dark/40 backdrop-blur-sm sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel}>
          <motion.div role="alertdialog" aria-modal="true" aria-labelledby="cfm-title" onClick={(e) => e.stopPropagation()} initial={{ y: 40, opacity: 0.6 }} animate={{ y: 0, opacity: 1 }} className="w-full rounded-t-[28px] bg-white p-6 pb-[max(24px,env(safe-area-inset-bottom))] shadow-card sm:max-w-sm sm:rounded-2xl sm:pb-6">
            <p id="cfm-title" className="text-lg font-bold text-ink">{title}</p>
            <p className="mt-1 text-[15px] text-ink-body/80 sm:text-sm">{text}</p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button onClick={onCancel} className="focus-ring h-12 rounded-xl border border-line px-4 text-[15px] font-medium hover:bg-surface sm:h-10 sm:rounded-lg sm:text-sm">Annuler</button>
              <Btn variant="danger" onClick={onConfirm} loading={busy} className="h-12 sm:h-10">{confirmLabel}</Btn>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Field({ id, label, children, hint }: { id: string; label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-[14px] font-semibold text-ink sm:text-[13px]">{label}</label>
      {children}
      {hint && <p className="mt-1 text-[13px] text-ink-secondary sm:text-[11.5px]">{hint}</p>}
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { id: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-grid overflow-hidden rounded-lg border border-[#E2DEEA]" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button key={o.id} role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)} className={cn("focus-ring h-11 px-3.5 text-[14px] font-medium transition-colors sm:h-9 sm:text-[13px]", value === o.id ? "bg-primary text-white" : "bg-white text-ink hover:bg-surface")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ago(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "à l'instant";
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
  const d = Math.floor(diff / 86400);
  return d === 1 ? "hier" : `il y a ${d} j`;
}

export function shortDay(iso: string) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
}

/** Barre d'actions fixée en bas sur mobile pour les éditeurs (lettres, e-mails). */
export function MobileDocBar({ onSave, saving, onPreview }: { onSave: () => void; saving?: boolean; onPreview: () => void }) {
  return (
    <div data-testid="doc-actions" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgba(15,18,56,0.06)] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-xl gap-2">
        <button type="button" onClick={onPreview} data-testid="open-doc-preview" className="focus-ring inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-primary/50 bg-white text-[15px] font-semibold text-primary-deep">Voir l&apos;aperçu</button>
        <button type="button" onClick={onSave} disabled={saving} data-testid="save-doc-mobile" className="focus-ring inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary text-[15px] font-semibold text-white shadow-glow disabled:opacity-60">{saving ? "Enregistrement…" : "Enregistrer"}</button>
      </div>
    </div>
  );
}
