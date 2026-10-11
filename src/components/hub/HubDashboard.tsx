"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Bell, Plus, Sparkles } from "lucide-react";
import { applications, modules } from "@/lib/hub-data";
import { CvList, type CvSummary } from "./CvList";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;
const fade = (i: number) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay: 0.04 * i, ease } });

const moduleHref = (slug: string) => `/hub/${slug}`;

const statusTone: Record<string, string> = {
  Entretien: "bg-success-bg text-success-text",
  Envoyée: "bg-primary-muted text-primary",
  Relance: "bg-warning-bg text-warning-text",
};

export function HubTopBar({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <motion.header {...fade(0)} className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[38px]">{title}</h1>
        <p className="mt-2 text-[15px] text-ink-body/80">{subtitle}</p>
      </div>
      <div className="flex shrink-0 items-center gap-4 pt-1">
        <button aria-label="Notifications" className="focus-ring relative grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-surface">
          <Bell size={26} strokeWidth={1.6} />
          <span className="absolute right-2 top-1.5 h-2.5 w-2.5 rounded-full bg-[#7A51EF] ring-2 ring-white" />
        </button>
        <button aria-label="Suggestions" className="focus-ring hidden h-[50px] w-[50px] place-items-center rounded-full bg-[#F1EAFD] text-primary hover:bg-primary-muted sm:grid">
          <Sparkles size={24} className="fill-primary" />
        </button>
      </div>
    </motion.header>
  );
}

export function HubDashboard({ firstName, cvs }: { firstName: string; cvs: CvSummary[] }) {
  return (
    <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
      <HubTopBar title="Hub — choisis ton outil" subtitle="Accède à tous tes outils CVafri en un seul endroit." />

      <section aria-label="Outils CVafri" className="mt-7 grid gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        {modules.map((m, i) => (
          <motion.article
            key={m.slug}
            {...fade(1 + i)}
            className="group flex flex-col rounded-[14px] border border-[#EEEBF3] bg-white p-5 shadow-[0_2px_10px_rgba(15,18,56,0.04)] transition-shadow hover:shadow-card"
          >
            <span className="grid h-16 w-16 place-items-center rounded-xl bg-primary-tile text-primary-deep transition-colors group-hover:bg-primary group-hover:text-white">
              <m.icon size={30} strokeWidth={1.5} />
            </span>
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
        <div className="mt-5 grid gap-[18px] lg:grid-cols-[1.6fr_1fr]">
          <div className="min-w-0 rounded-[14px] border border-[#EEEBF3] bg-white p-5 shadow-[0_2px_10px_rgba(15,18,56,0.04)] sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-semibold">Mes CV récents</h3>
              <Link href="/hub/cv" className="focus-ring inline-flex items-center gap-1.5 rounded-md bg-primary-muted px-3 py-2 text-xs font-semibold text-primary hover:bg-primary hover:text-white">
                <Plus size={14} /> Nouveau CV
              </Link>
            </div>
            <div className="mt-3">
              <CvList cvs={cvs} limit={4} />
            </div>
            {cvs.length > 4 && <Link href="/hub/mes-cv" className="focus-ring mt-2 inline-block rounded text-xs font-semibold text-primary hover:underline">Voir tous mes CV ({cvs.length})</Link>}
          </div>
          <div className="min-w-0 rounded-[14px] border border-[#EEEBF3] bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-semibold">Suivi candidatures <span className="ml-1 rounded bg-white px-1.5 py-0.5 align-middle text-[10px] font-medium text-ink-secondary">démo</span></h3>
              <Link href="/hub/suivi" className="focus-ring rounded text-xs font-semibold text-primary hover:underline">Tout voir</Link>
            </div>
            <ul className="mt-4 space-y-3">
              {applications.map((a) => (
                <li key={a.company} className="rounded-xl border border-[#EEEBF3] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold">{a.company}</p>
                    <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold", statusTone[a.status])}>{a.status}</span>
                  </div>
                  <p className="mt-1 flex justify-between text-xs text-ink-secondary"><span>{a.role}</span><span className="font-mono">{a.date}</span></p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
