"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CreditCard, Bell, BellOff, CalendarClock, CheckCheck, FilePenLine, FileText, Gauge, Lightbulb, Loader2, Sparkles, Target, X } from "lucide-react";
import type { Notif, NotifKind } from "@/lib/notifications-core";
import { helpFor } from "@/lib/help-tips";
import { cn } from "@/lib/cn";

/** Popover accessible : fermeture au clic extérieur et sur Échap (focus rendu au bouton). */
function usePopover() {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    const t = setTimeout(() => panel.current?.focus(), 30);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); clearTimeout(t); };
  }, [open]);
  return { open, setOpen, wrap, trigger, panel };
}

const panelCls = "absolute top-[calc(100%+10px)] z-50 w-[min(380px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-[#E8E5EF] bg-white text-left shadow-[0_18px_50px_-12px_rgba(40,25,110,0.35)] focus:outline-none max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:z-[60] max-sm:w-full max-sm:rounded-b-none max-sm:rounded-t-[28px] max-sm:border-0 max-sm:pb-[env(safe-area-inset-bottom)]";
const mobileAnim = { initial: { opacity: 0, y: 40 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 40 }, transition: { duration: 0.2 } };
/** Fond assombri derrière la feuille (mobile uniquement). */
function Backdrop({ onClose }: { onClose: () => void }) {
  return <motion.div aria-hidden className="fixed inset-0 z-[55] bg-dark/40 sm:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />;
}
function useSmall() {
  const [m, setM] = useState(false);
  useEffect(() => { const q = window.matchMedia("(max-width: 639px)"); const f = () => setM(q.matches); f(); q.addEventListener("change", f); return () => q.removeEventListener("change", f); }, []);
  return m;
}
const anim = { initial: { opacity: 0, y: -6, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: -6, scale: 0.98 }, transition: { duration: 0.16 } };

const ICONS: Record<NotifKind, typeof Bell> = { relance: CalendarClock, cv: FilePenLine, lettre: FileText, ats: Gauge, abonnement: CreditCard };
const when = (d: string) => {
  const day = d.slice(0, 10);
  return new Date(`${day}T12:00:00`).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
};

export function NotificationsMenu() {
  const { open, setOpen, wrap, trigger, panel } = usePopover();
  const id = useId();
  const [items, setItems] = useState<Notif[] | null>(null);
  const [unread, setUnread] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const small = useSmall();

  const apply = (d: { items: Notif[]; unread: number }) => { setItems(d.items); setUnread(d.unread); setError(false); };
  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/notifications", { cache: "no-store" });
      if (!r.ok) throw new Error();
      apply(await r.json());
    } catch { setError(true); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (open) load(); }, [open, load]);

  const markRead = async (body: { all: true } | { keys: string[] }) => {
    const r = await fetch("/api/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true });
    if (r.ok) apply(await r.json());
  };
  const markAll = async () => { setBusy(true); try { await markRead({ all: true }); } finally { setBusy(false); } };
  const openItem = (n: Notif) => {
    if (!n.read) { setItems((xs) => xs?.map((x) => (x.key === n.key ? { ...x, read: true } : x)) ?? null); setUnread((u) => Math.max(0, u - 1)); markRead({ keys: [n.key] }); }
    setOpen(false);
  };

  return (
    <div ref={wrap} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={unread ? `Notifications, ${unread} non lue${unread > 1 ? "s" : ""}` : "Notifications"}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        data-testid="notif-button"
        className={cn("focus-ring relative grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-surface", open && "bg-surface")}
      >
        <Bell size={26} strokeWidth={1.6} />
        {unread > 0 && (
          <span data-testid="notif-badge" className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#7A51EF] px-1 text-[11px] font-bold leading-none text-white ring-2 ring-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && <Backdrop key="bd" onClose={() => setOpen(false)} />}
        {open && (
          <motion.div key="p" {...(small ? mobileAnim : anim)} ref={panel} id={id} role="dialog" aria-label="Notifications" tabIndex={-1} data-testid="notif-panel" className={cn(panelCls, "-right-[52px] sm:right-0")}>
            <div className="flex items-center justify-between gap-2 border-b border-[#EEEBF3] py-3 pl-4 pr-2">
              <p className="flex items-center gap-1.5 whitespace-nowrap text-[15px] font-bold text-ink">Notifications {unread > 0 && <span aria-label={`${unread} non lue${unread > 1 ? "s" : ""}`} className="grid h-5 min-w-5 place-items-center rounded-full bg-primary-muted px-1.5 text-[11px] font-bold text-primary">{unread}</span>}</p>
              <div className="flex items-center gap-1">
                {unread > 0 && (
                  <button type="button" onClick={markAll} disabled={busy} data-testid="notif-mark-all" className="focus-ring inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-md px-2 text-[14px] font-semibold sm:min-h-0 sm:py-1 sm:text-[12.5px] text-primary hover:bg-primary-muted disabled:opacity-60">
                    {busy ? <Loader2 size={14} className="animate-spin" /> : <CheckCheck size={14} />} <span className="sm:hidden">Tout lu</span><span className="hidden sm:inline">Tout marquer comme lu</span>
                  </button>
                )}
                <button type="button" onClick={() => { setOpen(false); trigger.current?.focus(); }} aria-label="Fermer les notifications" className="focus-ring grid h-11 w-11 sm:h-8 sm:w-8 place-items-center rounded-md text-ink-secondary hover:bg-surface"><X size={16} /></button>
              </div>
            </div>
            <div className="max-h-[min(420px,65vh)] overflow-y-auto">
              {items === null && !error && <p className="flex items-center gap-2 px-4 py-6 text-sm text-ink-secondary"><Loader2 size={16} className="animate-spin" /> Chargement…</p>}
              {error && <p className="px-4 py-6 text-sm text-danger">Impossible de charger les notifications. Réessaie dans un instant.</p>}
              {items && items.length === 0 && (
                <div data-testid="notif-empty" className="flex flex-col items-center px-6 py-9 text-center">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-primary-tile text-primary-deep"><BellOff size={22} /></span>
                  <p className="mt-3 text-sm font-semibold text-ink">Aucune notification</p>
                  <p className="mt-1 text-[12.5px] text-ink-secondary">Tes relances à faire, nouveaux documents et conseils ATS apparaîtront ici.</p>
                </div>
              )}
              {items && items.length > 0 && (
                <ul className="divide-y divide-[#F1EFF5]">
                  {items.map((n) => {
                    const Icon = ICONS[n.kind];
                    return (
                      <li key={n.key}>
                        <Link href={n.href} onClick={() => openItem(n)} data-testid={`notif-${n.kind}`} data-read={n.read ? "1" : "0"} className={cn("focus-ring flex gap-3 px-4 py-3 hover:bg-surface", !n.read && "bg-[#FAF8FF]")}>
                          <span className={cn("mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full", n.urgent ? "bg-danger/10 text-danger" : n.kind === "ats" ? "bg-warning-bg text-warning-text" : "bg-primary-tile text-primary-deep")}><Icon size={17} /></span>
                          <span className="min-w-0 flex-1">
                            <span className={cn("block text-[15px] text-ink sm:text-[13.5px]", !n.read ? "font-bold" : "font-medium")}>{n.title}</span>
                            <span className="mt-0.5 block text-[14px] leading-snug text-ink-body/80 line-clamp-2 sm:text-[12.5px]">{n.body}</span>
                            <span className="mt-1 block text-[12.5px] text-ink-secondary sm:text-[11px]">{when(n.date)}</span>
                          </span>
                          {!n.read && <span aria-label="Non lue" className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#7A51EF]" />}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <Link href="/dashboard/suivi" onClick={() => setOpen(false)} className="focus-ring block border-t border-[#EEEBF3] px-4 py-3.5 text-center text-[15px] font-semibold sm:py-2.5 sm:text-[12.5px] text-primary hover:bg-surface">Voir le tracker de candidatures</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const QUICK = [
  { href: "/dashboard/cv", label: "Créer un CV", icon: FilePenLine, testid: "help-create-cv" },
  { href: "/dashboard/scores?nouvelle=1", label: "Calculer mon score", icon: Gauge, testid: "help-score" },
  { href: "/dashboard/adapter", label: "Adapter à une offre", icon: Target, testid: "help-adapt" },
];

export function HelpMenu() {
  const { open, setOpen, wrap, trigger, panel } = usePopover();
  const id = useId();
  const ctx = helpFor(usePathname() ?? "/dashboard");
  const small = useSmall();
  return (
    <div ref={wrap} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Astuces et aide rapide"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        data-testid="help-button"
        className={cn("focus-ring grid h-11 w-11 place-items-center rounded-full bg-[#F1EAFD] text-primary hover:bg-primary-muted sm:h-[50px] sm:w-[50px]", open && "ring-2 ring-primary/30")}
      >
        <Sparkles size={24} className="fill-primary" />
      </button>
      <AnimatePresence>
        {open && <Backdrop key="bd" onClose={() => setOpen(false)} />}
        {open && (
          <motion.div key="p" {...(small ? mobileAnim : anim)} ref={panel} id={id} role="dialog" aria-label="Astuces et aide rapide" tabIndex={-1} data-testid="help-panel" className={cn(panelCls, "right-0")}>
            <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-[#F4EEFF] to-white px-4 py-3">
              <p className="flex items-center gap-2 text-[15px] font-bold text-ink"><Sparkles size={17} className="fill-primary text-primary" /> Astuces · Aide rapide</p>
              <button type="button" onClick={() => { setOpen(false); trigger.current?.focus(); }} aria-label="Fermer l'aide" className="focus-ring grid h-11 w-11 sm:h-8 sm:w-8 place-items-center rounded-md text-ink-secondary hover:bg-white"><X size={16} /></button>
            </div>
            <div className="max-h-[min(440px,65vh)] overflow-y-auto px-4 pb-4 pt-3">
              <p className="text-[13px] font-bold uppercase tracking-wide text-primary-deep sm:text-[12px]" data-testid="help-context">{ctx.title}</p>
              <ul className="mt-2 space-y-2.5">
                {ctx.tips.map((t) => (
                  <li key={t} className="flex gap-2.5 text-[15px] leading-snug text-ink-body sm:text-[13px]"><Lightbulb size={16} className="mt-0.5 shrink-0 text-warning" /> {t}</li>
                ))}
              </ul>
              <p className="mt-4 text-[12px] font-bold uppercase tracking-wide text-primary-deep">Raccourcis</p>
              <div className="mt-2 grid gap-2">
                {QUICK.map((q) => (
                  <Link key={q.href} href={q.href} onClick={() => setOpen(false)} data-testid={q.testid} className="focus-ring flex h-12 items-center gap-3 rounded-xl border border-[#E8E5EF] px-3 text-[15px] font-semibold sm:h-11 sm:text-[14px] text-ink hover:border-primary/50 hover:bg-primary-muted">
                    <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary-tile text-primary-deep"><q.icon size={16} /></span> {q.label}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function HeaderActions() {
  return (
    <div className="flex shrink-0 items-center gap-2 pt-1 sm:gap-4">
      <NotificationsMenu />
      <HelpMenu />
    </div>
  );
}
