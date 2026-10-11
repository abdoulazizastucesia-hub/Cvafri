"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Bell, Briefcase, CalendarClock, Crown, Gauge, Plus, Sparkles, Target } from "lucide-react";
import { usePlan } from "@/components/pricing/PlanContext";
import { modules } from "@/lib/hub-data";
import type { HubStats } from "@/lib/applications";
import { statusOf } from "@/lib/tracker";
import { CvList, type CvSummary } from "./CvList";
import { HeaderActions } from "./HeaderMenus";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;
const fade = (i: number) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay: 0.04 * i, ease } });

const moduleHref = (slug: string) => `/dashboard/${slug}`;

const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;
const dayFr = (d: string | null) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }) : "");

/** Badge « donnée réelle » affiché sur chaque carte d'outil. */
function moduleBadge(slug: string, s: HubStats): string | null {
  switch (slug) {
    case "cv": return s.cvs ? plural(s.cvs, "CV", "CV") : null;
    case "scores": return s.lastReport ? `ATS ${s.lastReport.atsScore}` : null;
    case "lettres": return s.letters ? plural(s.letters, "lettre", "lettres") : null;
    case "suivi": return s.applications ? plural(s.applications, "candidature", "candidatures") : null;
    case "emails": return s.emails ? plural(s.emails, "e-mail", "e-mails") : null;
    case "checklist": return s.checklistProgress !== null ? `${s.checklistProgress} % prêt` : null;
    default: return null;
  }
}

export function HubTopBar({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <motion.header {...fade(0)} className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[38px]">{title}</h1>
        <p className="mt-2 text-[15px] text-ink-body/80">{subtitle}</p>
      </div>
      <HeaderActions />
    </motion.header>
  );
}

/** Bandeau « Passe à Pro » pour les comptes gratuits. */
function UpgradeBanner() {
  const { paid } = usePlan();
  if (paid) return null;
  return (
    <motion.div {...fade(1)} data-testid="dashboard-upgrade" className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#E6DDFB] bg-[linear-gradient(100deg,#F6F1FF,#FCFAFE)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <p className="flex items-start gap-3 text-[14.5px] text-ink-body">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-white"><Crown size={19} /></span>
        <span><b className="text-ink">Passe à Pro</b> — CV, lettres, mails et scores illimités, export Word, couleurs, tracker et checklist. Ou le Pass Candidature : 2 000 FCFA pour 7 jours.</span>
      </p>
      <Link href="/tarifs" className="btn-primary h-10 shrink-0 justify-center rounded-xl px-4 text-[14px] font-semibold">Voir les offres <ArrowRight size={15} /></Link>
    </motion.div>
  );
}

export function HubDashboard({ firstName, cvs, stats }: { firstName: string; cvs: CvSummary[]; stats: HubStats }) {
  return (
    <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
      <HubTopBar title="Dashboard — choisis ton outil" subtitle="Accède à tous tes outils CVafri en un seul endroit." />
      <UpgradeBanner />

      <section aria-label="Outils CVafri" className="mt-7 grid gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        {modules.map((m, i) => (
          <motion.article
            key={m.slug}
            {...fade(1 + i)}
            className="group flex flex-col rounded-[14px] border border-[#EEEBF3] bg-white p-5 shadow-[0_2px_10px_rgba(15,18,56,0.04)] transition-shadow hover:shadow-card"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="grid h-16 w-16 place-items-center rounded-xl bg-primary-tile text-primary-deep transition-colors group-hover:bg-primary group-hover:text-white">
                <m.icon size={30} strokeWidth={1.5} />
              </span>
              {moduleBadge(m.slug, stats) && <span className="rounded-full bg-primary-muted px-2.5 py-1 text-[11px] font-semibold text-primary" data-testid={`badge-${m.slug}`}>{moduleBadge(m.slug, stats)}</span>}
            </div>
            <h2 className="mt-4 whitespace-nowrap text-[17.5px] font-semibold tracking-[-0.01em] text-ink">{m.title}</h2>
            <p className="mt-2 flex-1 text-[12.5px] leading-[1.6] text-ink-body">{m.desc}</p>
            <Link
              href={moduleHref(m.slug)}
              className="focus-ring mt-4 inline-flex h-[38px] w-[95px] items-center justify-center rounded-md bg-[#764CEE] text-[15px] font-medium text-white transition-colors hover:bg-primary-hover"
            >
              Ouvrir
            </Link>
          </motion.article>
        ))}
      </section>

      {/* Activité récente */}
      <section className="mt-12">
        <h2 className="text-[22px] font-bold tracking-tight text-ink">
          Bonjour {firstName}, <span className="font-serif text-[26px] font-normal italic text-primary">voici ton activité.</span>
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-[18px] xl:grid-cols-4" data-testid="hub-stats">
          <Stat icon={Briefcase} label="Candidatures" value={String(stats.applications)} href="/dashboard/suivi" testid="stat-applications" />
          <Stat icon={CalendarClock} label="Relances à faire" value={String(stats.relances)} href="/dashboard/suivi" testid="stat-relances-hub" alert={stats.relances > 0} />
          <Stat icon={Gauge} label="Dernier score ATS" value={stats.lastReport ? `${stats.lastReport.atsScore}/100` : "—"} href={stats.lastReport ? `/dashboard/scores?id=${stats.lastReport.id}` : "/dashboard/scores"} testid="stat-ats" />
          <Stat icon={Target} label="Dernier matching" value={stats.lastReport?.matchScore != null ? `${stats.lastReport.matchScore}/100` : "—"} href={stats.lastReport ? `/dashboard/scores?id=${stats.lastReport.id}` : "/dashboard/adapter"} testid="stat-match" />
        </div>
        <div className="mt-[18px] grid gap-[18px] lg:grid-cols-[1.6fr_1fr]">
          <div className="min-w-0 rounded-[14px] border border-[#EEEBF3] bg-white p-5 shadow-[0_2px_10px_rgba(15,18,56,0.04)] sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-semibold">Mes CV récents</h3>
              <Link href="/dashboard/cv" className="focus-ring inline-flex items-center gap-1.5 rounded-md bg-primary-muted px-3 py-2 text-xs font-semibold text-primary hover:bg-primary hover:text-white">
                <Plus size={14} /> Nouveau CV
              </Link>
            </div>
            <div className="mt-3">
              <CvList cvs={cvs} limit={4} />
            </div>
            {cvs.length > 4 && <Link href="/dashboard/mes-cv" className="focus-ring mt-2 inline-block rounded text-xs font-semibold text-primary hover:underline">Voir tous mes CV ({cvs.length})</Link>}
          </div>
          <div className="min-w-0 rounded-[14px] border border-[#EEEBF3] bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-semibold">Suivi candidatures</h3>
              <Link href="/dashboard/suivi" className="focus-ring rounded text-xs font-semibold text-primary hover:underline">Tout voir</Link>
            </div>
            {stats.recentApplications.length ? (
              <ul className="mt-4 space-y-3" data-testid="hub-recent-apps">
                {stats.recentApplications.map((a) => {
                  const st = statusOf(a.status);
                  return (
                    <li key={a.id}>
                      <Link href="/dashboard/suivi" className="focus-ring block rounded-xl border border-[#EEEBF3] bg-white p-4 hover:border-primary/40">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold">{a.company}</p>
                          <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold", a.due ? "bg-warning-bg text-warning-text" : st.tone)}>{a.due ? "Relance" : st.label}</span>
                        </div>
                        <p className="mt-1 flex justify-between gap-2 text-xs text-ink-secondary"><span className="truncate">{a.position}</span><span className="shrink-0 font-mono">{dayFr(a.due ? a.followUpAt : a.appliedAt || a.followUpAt)}</span></p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-[#DCD3F7] bg-white p-5 text-center">
                <p className="text-sm font-semibold">Aucune candidature suivie</p>
                <p className="mt-1 text-xs text-ink-secondary">Ajoute tes candidatures pour ne rater aucune relance.</p>
                <Link href="/dashboard/suivi" className="focus-ring mt-3 inline-flex items-center gap-1.5 rounded-md bg-primary-muted px-3 py-2 text-xs font-semibold text-primary hover:bg-primary hover:text-white"><Plus size={14} /> Ajouter</Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

function Stat({ icon: Icon, label, value, href, testid, alert }: { icon: typeof Briefcase; label: string; value: string; href: string; testid: string; alert?: boolean }) {
  return (
    <Link href={href} className="focus-ring flex items-center gap-3 rounded-[14px] border border-[#EEEBF3] bg-white p-4 shadow-[0_2px_10px_rgba(15,18,56,0.04)] transition-shadow hover:shadow-card" data-testid={testid}>
      <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl", alert ? "bg-warning-bg text-warning-text" : "bg-primary-tile text-primary-deep")}><Icon size={21} strokeWidth={1.6} /></span>
      <span className="min-w-0">
        <span className="block font-mono text-[22px] font-semibold leading-none text-ink" data-value>{value}</span>
        <span className="mt-1 block truncate text-[12px] text-ink-secondary">{label}</span>
      </span>
    </Link>
  );
}
