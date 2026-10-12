"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Clock, Download, FileText, Pencil, Plus, Trash2, type LucideIcon } from "lucide-react";
import { HubTopBar } from "@/components/hub/HubDashboard";
import { Card, ConfirmDialog, EmptyState, ago, api, useToast } from "./ui";
import { EMAIL_ICONS, LETTER_ICONS, MailIcon } from "./icons";
import { NotebookText } from "lucide-react";

export type DocRow = { id: string; type: string; tone: string; title: string; updatedAt: string };

/** Accueil commun Lettres / Mails : modèles à créer + documents enregistrés. */
export function DocsHome({ kind, title, subtitle, types, rows }: {
  kind: "lettres" | "emails";
  title: string;
  subtitle: string;
  types: { id: string; label: string; desc: string }[];
  rows: DocRow[];
}) {
  const icon: LucideIcon = kind === "lettres" ? NotebookText : MailIcon;
  const typeIcons: Record<string, LucideIcon> = kind === "lettres" ? LETTER_ICONS : EMAIL_ICONS;
  const router = useRouter();
  const toast = useToast();
  const [del, setDel] = useState<DocRow | null>(null);
  const [busy, setBusy] = useState(false);
  const apiBase = kind === "lettres" ? "/api/letters" : "/api/emails";
  const label = (t: string) => types.find((x) => x.id === t)?.label ?? t;

  const remove = async () => {
    if (!del) return;
    setBusy(true);
    const r = await api(`${apiBase}/${del.id}`, { method: "DELETE" });
    setBusy(false);
    setDel(null);
    toast(r.ok ? "ok" : "err", r.ok ? "Supprimé." : r.error);
    router.refresh();
  };

  return (
    <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
      <HubTopBar title={title} subtitle={subtitle} />
      <section aria-label="Modèles" className="mt-6 grid gap-3 sm:mt-7 sm:grid-cols-2 sm:gap-[18px] xl:grid-cols-3">
        {types.map((t) => {
          const Icon = typeIcons[t.id] ?? icon;
          return (
            <Link key={t.id} href={`/dashboard/${kind}/editer?type=${t.id}`} data-testid={`new-${t.id}`} className="focus-ring group flex items-start gap-4 rounded-[14px] border border-[#EEEBF3] bg-white p-4 shadow sm:p-5-[0_2px_10px_rgba(15,18,56,0.04)] transition-shadow hover:shadow-card">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary-tile text-primary-deep transition-colors group-hover:bg-primary group-hover:text-white"><Icon size={24} strokeWidth={1.5} /></span>
              <span className="min-w-0">
                <span className="block text-[15.5px] font-semibold text-ink">{t.label}</span>
                <span className="mt-1 block text-[14px] leading-relaxed text-ink-body/80 sm:text-[12.5px]">{t.desc}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-[14px] font-semibold text-primary sm:text-[12.5px]"><Plus size={14} /> Créer</span>
              </span>
            </Link>
          );
        })}
      </section>
      <Card className="mt-7">
        <h2 className="text-[17px] font-semibold text-ink">Mes documents enregistrés</h2>
        <div className="mt-3">
          {rows.length === 0 ? (
            <EmptyState icon={icon} title="Rien d'enregistré pour le moment" text="Choisis un modèle ci-dessus : formulaire guidé, aperçu en direct et pré-remplissage depuis ton CV." />
          ) : (
            <ul className="divide-y divide-line" data-testid={`${kind}-list`}>
              {rows.map((r) => {
                const Icon = typeIcons[r.type] ?? icon;
                return (
                  <li key={r.id} className="flex flex-wrap items-center gap-3 py-4 sm:flex-nowrap">
                    <span className="grid h-11 w-10 shrink-0 place-items-center rounded-lg bg-primary-tile text-primary"><Icon size={18} /></span>
                    <div className="min-w-0 flex-1">
                      <Link href={`/dashboard/${kind}/editer?id=${r.id}`} className="focus-ring block truncate rounded py-[11px] text-[15px] leading-[22px] sm:leading-normal font-semibold text-ink hover:text-primary sm:py-0 sm:text-sm">{r.title}</Link>
                      <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[13px] text-ink-secondary sm:text-xs">
                        <span className="rounded-md bg-primary-muted px-1.5 py-0.5 text-primary">{label(r.type)}</span>
                        <span>{r.tone === "FORMEL" ? "Formel" : "Standard"}</span>
                        <Clock size={11} /> {ago(r.updatedAt)}
                      </p>
                    </div>
                    <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-1.5">
                      <Link href={`/dashboard/${kind}/editer?id=${r.id}`} className="focus-ring inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-[14px] font-semibold sm:h-9 sm:flex-none sm:text-xs text-white hover:bg-primary-hover"><Pencil size={14} /> Ouvrir</Link>
                      {kind === "lettres" && (
                        <a href={`/api/letters/${r.id}/pdf`} aria-label={`Télécharger ${r.title} en PDF`} className="focus-ring grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line sm:h-9 sm:w-9 text-primary-deep hover:bg-primary-muted"><Download size={15} /></a>
                      )}
                      <a href={`/api/${kind === "lettres" ? "letters" : "emails"}/${r.id}/docx`} aria-label={`Télécharger ${r.title} en Word`} title="Télécharger en Word (.docx)" className="focus-ring inline-flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-lg border border-line px-3 text-[14px] font-semibold sm:h-9 sm:px-2.5 sm:text-xs text-primary-deep hover:bg-primary-muted"><FileText size={14} /> <span className="hidden min-[400px]:inline sm:inline">Word</span></a>
                      <button onClick={() => setDel(r)} aria-label={`Supprimer ${r.title}`} className="focus-ring grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line sm:h-9 sm:w-9 text-ink-secondary hover:border-danger/40 hover:bg-danger/5 hover:text-danger"><Trash2 size={15} /></button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Card>
      <ConfirmDialog open={!!del} title="Supprimer ce document ?" text="Cette action est définitive." onCancel={() => setDel(null)} onConfirm={remove} busy={busy} />
    </main>
  );
}
