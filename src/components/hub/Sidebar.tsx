"use client";

import Link from "next/link";
import { InstallApp } from "@/components/pwa/InstallApp";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, ArrowRight, ChevronDown, Crown, CreditCard, LayoutGrid, Loader2, LogOut, UserX, X } from "lucide-react";
import type { ClientPlan } from "@/components/pricing/PlanContext";
import { Logo } from "@/components/ui/Logo";
import { navItems } from "@/lib/hub-data";
import { cn } from "@/lib/cn";

const SEPARATE_BEFORE = new Set(["/dashboard/suivi", "/dashboard/checklist"]);

/** Lien « Administration » (rôle ADMIN uniquement), visible dans la barre latérale (bureau) et le menu « Plus » (mobile). */
function AdminLink({ onNavigate, testid }: { onNavigate?: () => void; testid: string }) {
  const pathname = usePathname();
  return (
    <>
      <div className="mx-2 my-3 h-px bg-[#E4DFF0]" />
      <Link href="/admin" onClick={onNavigate} data-testid={testid} aria-current={pathname === "/admin" ? "page" : undefined}
        className="focus-ring flex h-[46px] items-center gap-4 rounded-xl px-4 text-[16px] font-semibold text-primary-deep hover:bg-white/70 hover:text-primary">
        <ShieldCheck size={22} strokeWidth={1.6} /> Administration
      </Link>
    </>
  );
}

function NavList({ onNavigate, compact = false }: { onNavigate?: () => void; compact?: boolean }) {
  const pathname = usePathname();
  return (
    <ul className={compact ? "space-y-[2px]" : "space-y-[5px]"}>
      {navItems.map((item) => {
        const active = pathname === item.href;
        return (
          <li key={item.href}>
            {SEPARATE_BEFORE.has(item.href) && <div className={cn("mx-2 h-px bg-[#E4DFF0]", compact ? "my-2" : "my-3")} />}
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "focus-ring relative flex items-center gap-4 rounded-xl px-4 text-[16px] font-medium transition-colors",
                compact ? "h-[42px]" : "h-[46px]",
                active ? "text-white" : "text-ink hover:bg-white/70 hover:text-primary"
              )}
            >
              {active && (
                <motion.span
                  layoutId="side-active"
                  className="absolute inset-0 rounded-xl bg-[linear-gradient(90deg,#6E4DE6,#7A51EF)] shadow-[0_8px_20px_-10px_rgba(98,54,232,0.8)]"
                />
              )}
              <item.icon size={22} strokeWidth={1.6} className="relative" />
              <span className="relative">{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export type ShellUser = { name: string; initials: string; roleLabel: string; plan?: ClientPlan; isAdmin?: boolean; noPassword?: boolean };

const dateFr = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });

/** Ligne « offre » du bloc compte : Gratuit / Pro · jusqu'au … */
export function PlanLine({ plan }: { plan: ClientPlan }) {
  return (
    <span data-testid="sidebar-plan" data-plan={plan.plan} className="mt-1 flex flex-wrap items-center gap-1 text-[11.5px] leading-tight">
      <span className={cn("rounded-full px-1.5 py-[1px] font-semibold", plan.paid ? "bg-primary text-white" : "bg-[#ECE8F6] text-ink-secondary")}>{plan.planLabel}</span>
      {plan.expiresAt ? <span className="text-ink-secondary">jusqu&apos;au {dateFr(plan.expiresAt)}</span> : plan.paid ? <span className="text-ink-secondary">sans expiration</span> : null}
    </span>
  );
}

export function Account({ user, up = true }: { user: ShellUser; up?: boolean }) {
  const [open, setOpen] = useState(false);
  const [del, setDel] = useState(false);
  return (
    <div className="relative">
      <AnimatePresence>{del && <DeleteAccountDialog noPassword={!!user.noPassword} onClose={() => setDel(false)} />}</AnimatePresence>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="focus-ring flex w-full items-center gap-3 rounded-xl border border-[#E8E3F3] bg-[#FAF9FE] p-3 text-left shadow-[0_2px_8px_rgba(15,18,56,0.04)] hover:bg-white"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#714AF1] text-[15px] font-semibold text-white">{user.initials}</span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-[13px] font-semibold text-ink [overflow-wrap:anywhere]">{user.name}</span>
          <span className="mt-0.5 block text-[12px] text-ink-secondary">{user.roleLabel}</span>
          {user.plan && <PlanLine plan={user.plan} />}
        </span>
        <ChevronDown size={18} className={cn("shrink-0 text-ink transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: up ? 6 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: up ? 6 : -6 }}
            className={cn("absolute inset-x-0 z-20 rounded-xl border border-line bg-white p-1.5 shadow-card", up ? "bottom-full mb-2" : "top-full mt-2")}
          >
            <Link role="menuitem" href="/dashboard/abonnement" onClick={() => setOpen(false)} data-testid="menu-abonnement" className="focus-ring flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface hover:text-primary">
              <CreditCard size={16} /> Mon abonnement
            </Link>
            {user.isAdmin && (
              <Link role="menuitem" href="/admin" onClick={() => setOpen(false)} data-testid="menu-admin" className="focus-ring flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface hover:text-primary">
                <ShieldCheck size={16} /> Administration
              </Link>
            )}
            <button role="menuitem" type="button" onClick={() => { setOpen(false); setDel(true); }} className="focus-ring flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-surface hover:text-danger">
              <UserX size={16} /> Supprimer mon compte
            </button>
            <form action="/api/auth/logout" method="post">
              <button role="menuitem" type="submit" className="focus-ring flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-danger hover:bg-danger/5">
                <LogOut size={16} /> Se déconnecter
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Carte « Passe à Pro » (comptes gratuits). */
export function UpgradeCard({ className }: { className?: string }) {
  return (
    <div data-testid="upgrade-card" className={cn("mb-3 rounded-xl border border-[#E6DDFB] bg-[#FCFAFE] p-4", className)}>
      <p className="flex items-center gap-2 text-[15px] font-semibold text-ink"><Crown size={20} className="fill-primary text-primary" /> Passe à Pro</p>
      <p className="mt-2 text-[12.5px] leading-relaxed text-ink-body">CV, lettres, mails et scores illimités, export Word et couleurs. Dès 3 500 FCFA / mois.</p>
      <Link href="/tarifs" className="focus-ring mt-3 flex h-10 items-center justify-center gap-2 rounded-lg border border-primary/50 bg-white text-[13px] font-semibold text-primary hover:bg-primary-muted">
        Voir les offres <ArrowRight size={15} />
      </Link>
    </div>
  );
}

export function Sidebar({ user }: { user: ShellUser }) {
  const pathname = usePathname();
  return (
    <aside className="hidden w-[240px] shrink-0 border-r border-[#EEEAF6] bg-[linear-gradient(170deg,#F8EEFF_0%,#F6F3FC_45%,#F7F5FC_100%)] lg:block">
      <div className="sticky top-0 flex h-[100dvh] flex-col px-3 pb-4 pt-6">
        <Link href="/" className={cn("focus-ring rounded-xl px-3", pathname === "/dashboard/scores" ? "mb-4" : "mb-7")}><Logo app /></Link>
        <nav aria-label="Navigation de l'espace" className="flex-1 overflow-y-auto">
          <NavList compact={pathname === "/dashboard/scores"} />
          {user.isAdmin && <AdminLink testid="nav-admin" />}
        </nav>
        {user.plan && !user.plan.paid && (pathname === "/dashboard/scores" || pathname === "/dashboard") && <UpgradeCard />}
        <Account user={user} />
      </div>
    </aside>
  );
}

const shortLabels: Record<string, string> = { "Scores ATS": "Scores" };

/** Navigation mobile : barre du bas (4 raccourcis) + tiroir « Plus ». */
export function MobileNav({ user }: { user: ShellUser }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const quick = navItems.slice(0, 4);
  const focus = pathname?.includes("/editer");
  return (
    <>
      <nav aria-label="Navigation mobile" data-testid="mobile-nav" className={cn("fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgba(15,18,56,0.06)] backdrop-blur-xl lg:hidden", focus && "hidden")}>
        <ul className="grid grid-cols-5">
          {quick.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link href={item.href} aria-current={active ? "page" : undefined} className={cn("focus-ring flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11.5px] font-semibold", active ? "bg-primary-muted text-primary-deep" : "text-ink-secondary")}>
                  <item.icon size={20} />
                  <span className="max-w-full truncate px-1">{shortLabels[item.label] ?? item.label}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <button onClick={() => setOpen(true)} aria-expanded={open} className="focus-ring flex min-h-[54px] w-full flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11.5px] font-semibold text-ink-secondary">
              <LayoutGrid size={20} />
              Plus
            </button>
          </li>
        </ul>
      </nav>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-dark/40 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.div
              role="dialog"
              aria-label="Menu"
              className="fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-y-auto rounded-t-[2rem] bg-surface p-5 pb-[calc(24px+env(safe-area-inset-bottom))] lg:hidden"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <Logo app />
                <button onClick={() => setOpen(false)} aria-label="Fermer" className="focus-ring grid h-11 w-11 place-items-center rounded-full bg-primary-muted text-primary"><X size={18} /></button>
              </div>
              <NavList onNavigate={() => setOpen(false)} />
              {user.isAdmin && <AdminLink onNavigate={() => setOpen(false)} testid="mobile-nav-admin" />}
              {user.plan && !user.plan.paid && <UpgradeCard className="mt-4" />}
              <InstallApp variant="menu" className="mt-4" />
              <div className="mt-4"><Account user={user} up={false} /></div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function DeleteAccountDialog({ onClose, noPassword }: { onClose: () => void; noPassword: boolean }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const res = await fetch("/api/account", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify(noPassword ? { confirmEmail: pw } : { password: pw }) });
    setBusy(false);
    if (res.ok) return window.location.assign("/");
    setErr((await res.json().catch(() => ({}))).error ?? "Suppression impossible.");
  };
  return (
    <motion.div className="fixed inset-0 z-[70] sheet-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.form onSubmit={submit} role="alertdialog" aria-modal="true" aria-labelledby="del-acc" initial={{ y: 30, opacity: 0.6 }} animate={{ y: 0, opacity: 1 }} className="sheet-panel p-6 sm:max-w-sm">
        <p id="del-acc" className="text-lg font-bold text-ink">Supprimer mon compte ?</p>
        <p className="mt-1 text-sm text-ink-body/80">Tous tes CV, lettres, e-mails, candidatures et rapports seront effacés définitivement.</p>
        <label htmlFor="del-pw" className="mt-4 block text-[13px] font-semibold">{noPassword ? "Pour confirmer, tape ton adresse e-mail" : "Confirme avec ton mot de passe"}</label>
        <input id="del-pw" type={noPassword ? "email" : "password"} autoComplete={noPassword ? "email" : "current-password"} value={pw} onChange={(e) => setPw(e.target.value)} className="input mt-1" />
        {err && <p role="alert" className="mt-2 text-[13px] font-medium text-danger">{err}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="focus-ring h-10 rounded-lg border border-line px-4 text-sm font-medium hover:bg-surface">Annuler</button>
          <button type="submit" disabled={busy || !pw} className="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-danger px-4 text-sm font-semibold text-white hover:bg-danger/90 disabled:opacity-60">
            {busy && <Loader2 size={15} className="animate-spin" />} Supprimer
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
