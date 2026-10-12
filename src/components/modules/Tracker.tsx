"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AlarmClock, Briefcase, CalendarDays, ClipboardCheck, ExternalLink, FileText, GripVertical, NotebookText, Plus, Trash2, X } from "lucide-react";
import { HubTopBar } from "@/components/hub/HubDashboard";
import type { AppItem } from "@/lib/applications";
import { DEFAULT_CHECKLIST, STATUSES, isDue, statusOf, todayDay, type StatusId } from "@/lib/tracker";
import { uid } from "@/components/cv/types";
import { cn } from "@/lib/cn";
import { Btn, Card, ConfirmDialog, EmptyState, Field, api, shortDay, useToast } from "./ui";

type Opt = { id: string; title: string };
type Form = { company: string; position: string; link: string; status: StatusId; appliedAt: string; followUpAt: string; notes: string; cvId: string; letterId: string };
const emptyForm = (status: StatusId = "A_POSTULER"): Form => ({ company: "", position: "", link: "", status, appliedAt: status === "A_POSTULER" ? "" : todayDay(), followUpAt: "", notes: "", cvId: "", letterId: "" });

export function Tracker({ initial, cvs, letters }: { initial: AppItem[]; cvs: Opt[]; letters: Opt[] }) {
  const toast = useToast();
  const router = useRouter();
  const [apps, setApps] = useState<AppItem[]>(initial);
  const [edit, setEdit] = useState<{ id: string | null; form: Form } | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [tab, setTab] = useState<StatusId | "ALL">("ALL");
  const [over, setOver] = useState<{ status: StatusId; index: number } | null>(null);

  const columns = useMemo(() => Object.fromEntries(STATUSES.map((s) => [s.id, apps.filter((a) => a.status === s.id).sort((a, b) => a.rank - b.rank)])) as Record<StatusId, AppItem[]>, [apps]);
  const due = apps.filter(isDue).length;

  const reload = async () => {
    const r = await api<{ applications: AppItem[] }>("/api/applications");
    if (r.ok) setApps(r.data.applications);
    router.refresh();
  };

  const move = async (id: string, status: StatusId, index: number) => {
    const cur = apps.find((a) => a.id === id);
    if (!cur) return;
    // mise à jour optimiste
    const col = columns[status].filter((a) => a.id !== id);
    col.splice(Math.min(index, col.length), 0, { ...cur, status });
    const ranks = new Map(col.map((a, i) => [a.id, i]));
    setApps((as) => as.map((a) => (ranks.has(a.id) ? { ...a, status: a.id === id ? status : a.status, rank: ranks.get(a.id)! } : a)));
    const r = await api(`/api/applications/${id}`, { method: "PATCH", body: { status, rank: Math.min(index, col.length - 1) } });
    if (!r.ok) { toast("err", r.error); reload(); }
    else if (cur.status !== status) toast("ok", `Déplacée vers « ${statusOf(status).label} ».`);
  };

  const onDragOverCol = (e: React.DragEvent, status: StatusId) => {
    e.preventDefault();
    const cards = [...(e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>("[data-card]")].filter((c) => c.dataset.card !== drag);
    let index = cards.length;
    for (let i = 0; i < cards.length; i++) {
      const r = cards[i].getBoundingClientRect();
      if (e.clientY < r.top + r.height / 2) { index = i; break; }
    }
    if (over?.status !== status || over.index !== index) setOver({ status, index });
  };

  const openEdit = (a: AppItem) => setEdit({ id: a.id, form: { company: a.company, position: a.position, link: a.link, status: a.status as StatusId, appliedAt: a.appliedAt, followUpAt: a.followUpAt, notes: a.notes, cvId: a.cvId ?? "", letterId: a.letterId ?? "" } });

  return (
    <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
      <HubTopBar title="Tracker candidatures" subtitle="Glisse tes candidatures d'une colonne à l'autre et ne rate plus aucune relance." />
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
        <Stat label="Candidatures" value={apps.length} />
        <Stat label="Relances à faire" value={due} tone={due ? "warn" : undefined} testId="stat-relances" />
        <Stat label="Entretiens" value={columns.ENTRETIEN.length} />
        <Stat label="Offres" value={columns.OFFRE.length} tone={columns.OFFRE.length ? "ok" : undefined} />
        <Btn className="col-span-2 h-12 sm:ml-auto sm:h-10" onClick={() => setEdit({ id: null, form: emptyForm() })} data-testid="new-application"><Plus size={16} /> Nouvelle candidature</Btn>
      </div>

      {apps.length === 0 && (
        <Card className="mt-5"><EmptyState icon={Briefcase} title="Aucune candidature suivie" text="Ajoute les offres qui t'intéressent : tu pourras les faire avancer jusqu'à l'offre d'embauche." action={<Btn onClick={() => setEdit({ id: null, form: emptyForm() })}><Plus size={16} /> Ajouter ma première candidature</Btn>} /></Card>
      )}

      {/* Kanban (bureau) */}
      {apps.length > 0 && (
        <div className="mt-5 hidden gap-3 lg:grid lg:grid-cols-5" data-testid="kanban">
          {STATUSES.map((s) => (
            <section
              key={s.id}
              aria-label={s.label}
              data-column={s.id}
              onDragOver={(e) => onDragOverCol(e, s.id)}
              onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null); }}
              onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData("text/plain") || drag; if (id) move(id, s.id, over?.status === s.id ? over.index : columns[s.id].filter((a) => a.id !== id).length); setDrag(null); setOver(null); }}
              className={cn("flex min-h-[420px] min-w-0 flex-col rounded-[14px] border bg-surface-2 p-2.5 transition-colors", over?.status === s.id ? "border-primary/50 bg-primary-tile" : "border-[#EEEBF3]")}
            >
              <header className="mb-2 flex items-center justify-between px-1.5 pt-1">
                <h2 className="flex items-center gap-2 text-[13.5px] font-semibold text-ink"><span className={cn("h-2.5 w-2.5 rounded-full", s.dot)} /> {s.label}</h2>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-ink-secondary">{columns[s.id].length}</span>
              </header>
              <div className="flex flex-1 flex-col gap-2">
                {columns[s.id].map((a, i) => (
                  <div key={a.id}>
                    {over?.status === s.id && over.index === i && drag !== a.id && <div className="mb-2 h-1 rounded-full bg-primary" />}
                    <AppCard app={a} dragging={drag === a.id} onOpen={() => openEdit(a)} onDragStart={(e) => { e.dataTransfer.setData("text/plain", a.id); e.dataTransfer.effectAllowed = "move"; setDrag(a.id); }} onDragEnd={() => { setDrag(null); setOver(null); }} />
                  </div>
                ))}
                {over?.status === s.id && over.index >= columns[s.id].filter((a) => a.id !== drag).length && <div className="h-1 rounded-full bg-primary" />}
                <button onClick={() => setEdit({ id: null, form: emptyForm(s.id) })} className="focus-ring mt-auto flex h-9 items-center justify-center gap-1.5 rounded-lg text-[12.5px] font-medium text-ink-secondary hover:bg-white hover:text-primary"><Plus size={14} /> Ajouter</button>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Onglets de statut (mobile / tablette) */}
      {apps.length > 0 && (
        <div className="mt-5 lg:hidden" data-testid="tracker-list">
          <div role="tablist" aria-label="Filtrer par statut" className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:-mx-8 sm:px-8">
            {[{ id: "ALL" as const, label: "Toutes", dot: "bg-primary" }, ...STATUSES].map((s) => {
              const n = s.id === "ALL" ? apps.length : columns[s.id as StatusId].length;
              const on = tab === s.id;
              return (
                <button key={s.id} role="tab" aria-selected={on} data-testid={`status-tab-${s.id}`} onClick={() => setTab(s.id)} className={cn("focus-ring inline-flex h-11 shrink-0 snap-start items-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition-colors", on ? "border-primary bg-primary text-white" : "border-[#EEEBF3] bg-white text-ink")}>
                  <span className={cn("h-2.5 w-2.5 rounded-full", on ? "bg-white" : s.dot)} /> {s.label}
                  <span className={cn("rounded-full px-1.5 text-[12.5px]", on ? "bg-white/20" : "bg-surface text-ink-secondary")}>{n}</span>
                </button>
              );
            })}
          </div>
          <ul className="mt-3 space-y-2.5">
            {(tab === "ALL" ? STATUSES.flatMap((s) => columns[s.id]) : columns[tab]).map((a) => {
              const st = statusOf(a.status);
              return (
                <li key={a.id} className={cn("rounded-2xl border bg-white p-4 shadow-[0_1px_3px_rgba(15,18,56,0.05)]", isDue(a) ? "border-warning/40" : "border-[#EEEBF3]")}>
                  <button onClick={() => openEdit(a)} className="focus-ring block min-h-[44px] w-full rounded text-left">
                    <p className="text-[16px] font-semibold text-ink">{a.company}</p>
                    <p className="text-[14px] text-ink-secondary">{a.position}</p>
                  </button>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-secondary">
                    {tab === "ALL" && <span className="inline-flex items-center gap-1.5 font-semibold text-ink"><span className={cn("h-2 w-2 rounded-full", st.dot)} />{st.label}</span>}
                    {isDue(a) ? <span className="inline-flex items-center gap-1 rounded-full bg-warning-bg px-2 py-0.5 font-semibold text-warning-text"><AlarmClock size={13} /> Relance à faire</span> : a.appliedAt ? <span className="inline-flex items-center gap-1"><CalendarDays size={13} /> Envoyée le {shortDay(a.appliedAt)}</span> : null}
                    {a.checklist && a.checklist.total > 0 && <span className="font-mono">{a.checklist.done}/{a.checklist.total} pièces</span>}
                  </div>
                  <label className="mt-3 flex items-center gap-2 text-[14px] font-medium text-ink-secondary">
                    Statut
                    <select aria-label={`Statut de ${a.company}`} value={a.status} onChange={(e) => move(a.id, e.target.value as StatusId, 999)} className="input h-11 flex-1 py-0 text-base">
                      {STATUSES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
                    </select>
                  </label>
                </li>
              );
            })}
            {tab !== "ALL" && columns[tab].length === 0 && <li className="rounded-2xl border border-dashed border-line p-6 text-center text-[15px] text-ink-secondary">Aucune candidature dans « {statusOf(tab).label} ».</li>}
          </ul>
        </div>
      )}

      <AnimatePresence>
        {edit && <AppModal state={edit} cvs={cvs} letters={letters} onClose={() => setEdit(null)} onSaved={async (msg) => { setEdit(null); toast("ok", msg); await reload(); }} />}
      </AnimatePresence>
    </main>
  );
}

function Stat({ label, value, tone, testId }: { label: string; value: number; tone?: "warn" | "ok"; testId?: string }) {
  return (
    <div data-testid={testId} className={cn("rounded-xl border px-4 py-2.5", tone === "warn" ? "border-warning/30 bg-warning-bg" : tone === "ok" ? "border-success/30 bg-success-bg" : "border-[#EEEBF3] bg-white")}>
      <p className={cn("font-mono text-[20px] font-semibold leading-none", tone === "warn" ? "text-warning-text" : tone === "ok" ? "text-success-text" : "text-ink")}>{value}</p>
      <p className="mt-1 text-[13px] font-medium text-ink-secondary sm:text-[11.5px]">{label}</p>
    </div>
  );
}

function AppCard({ app, dragging, onOpen, onDragStart, onDragEnd }: { app: AppItem; dragging: boolean; onOpen: () => void; onDragStart: (e: React.DragEvent) => void; onDragEnd: () => void }) {
  const due = isDue(app);
  return (
    <motion.article
      layout
      data-card={app.id}
      data-testid="app-card"
      draggable
      onDragStart={onDragStart as never}
      onDragEnd={onDragEnd}
      className={cn("group cursor-grab rounded-xl border bg-white p-3 shadow-[0_1px_3px_rgba(15,18,56,0.05)] transition-shadow hover:shadow-card active:cursor-grabbing", dragging ? "opacity-40" : "", due ? "border-warning/40" : "border-[#EEEBF3]")}
    >
      <div className="flex items-start gap-1.5">
        <GripVertical size={14} className="mt-0.5 shrink-0 text-ink-secondary/40 group-hover:text-primary" />
        <button onClick={onOpen} className="focus-ring min-w-0 flex-1 rounded text-left">
          <p className="truncate text-[13.5px] font-semibold text-ink">{app.company}</p>
          <p className="truncate text-[12px] text-ink-secondary">{app.position}</p>
        </button>
        {app.link && <a href={app.link} target="_blank" rel="noopener noreferrer" aria-label="Ouvrir l'offre" className="focus-ring grid h-6 w-6 shrink-0 place-items-center rounded text-ink-secondary hover:text-primary"><ExternalLink size={13} /></a>}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
        {due && <span className="inline-flex items-center gap-1 rounded-full bg-warning-bg px-2 py-0.5 font-semibold text-warning-text"><AlarmClock size={11} /> Relance à faire</span>}
        {!due && app.followUpAt && <span className="inline-flex items-center gap-1 text-ink-secondary"><AlarmClock size={11} /> {shortDay(app.followUpAt)}</span>}
        {app.appliedAt && <span className="inline-flex items-center gap-1 text-ink-secondary"><CalendarDays size={11} /> {shortDay(app.appliedAt)}</span>}
        {app.cvId && <FileText size={12} className="text-primary" aria-label="CV lié" />}
        {app.letterId && <NotebookText size={12} className="text-primary" aria-label="Lettre liée" />}
      </div>
      {app.checklist && app.checklist.total > 0 && (
        <div className="mt-2 flex items-center gap-2" title="Checklist du dossier">
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EEEAF8]"><span className="block h-full rounded-full bg-primary" style={{ width: `${(app.checklist.done / app.checklist.total) * 100}%` }} /></span>
          <span className="font-mono text-[10.5px] text-ink-secondary">{app.checklist.done}/{app.checklist.total}</span>
        </div>
      )}
    </motion.article>
  );
}

function AppModal({ state, cvs, letters, onClose, onSaved }: { state: { id: string | null; form: Form }; cvs: Opt[]; letters: Opt[]; onClose: () => void; onSaved: (msg: string) => void }) {
  const toast = useToast();
  const router = useRouter();
  const [f, setF] = useState<Form>(state.form);
  const [busy, setBusy] = useState(false);
  const [del, setDel] = useState(false);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const payload = () => ({ ...f, cvId: f.cvId || null, letterId: f.letterId || null });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await api(state.id ? `/api/applications/${state.id}` : "/api/applications", { method: state.id ? "PUT" : "POST", body: payload() });
    setBusy(false);
    if (!r.ok) return toast("err", r.error);
    onSaved(state.id ? "Candidature mise à jour." : "Candidature ajoutée.");
  };
  const remove = async () => {
    setBusy(true);
    const r = await api(`/api/applications/${state.id}`, { method: "DELETE" });
    setBusy(false);
    if (!r.ok) return toast("err", r.error);
    onSaved("Candidature supprimée.");
  };
  const checklist = async () => {
    if (!state.id) return;
    const list = await api<{ checklists: { id: string; applicationId: string | null }[] }>("/api/checklists");
    const existing = list.ok ? list.data.checklists.find((c) => c.applicationId === state.id) : undefined;
    if (existing) return router.push(`/dashboard/checklist?id=${existing.id}`);
    const r = await api<{ checklist: { id: string } }>("/api/checklists", { method: "POST", body: { title: `Dossier ${f.company} — ${f.position}`.slice(0, 120), applicationId: state.id, items: DEFAULT_CHECKLIST.map((label) => ({ id: uid(), label, done: false })) } });
    if (!r.ok) return toast("err", r.error);
    router.push(`/dashboard/checklist?id=${r.data.checklist.id}`);
  };

  return (
    <motion.div className="fixed inset-0 z-[60] sheet-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="app-title" initial={{ y: 30, opacity: 0.6 }} animate={{ y: 0, opacity: 1 }} className="sheet-panel p-5 sm:max-w-xl sm:p-6">
        <div className="flex items-center justify-between">
          <h2 id="app-title" className="text-xl font-bold text-ink">{state.id ? "Modifier la candidature" : "Nouvelle candidature"}</h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className="focus-ring grid h-11 w-11 place-items-center rounded-full text-ink-secondary hover:bg-surface sm:h-9 sm:w-9"><X size={18} /></button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field id="app-company" label="Entreprise *"><input id="app-company" required value={f.company} onChange={(e) => set("company", e.target.value)} className="input mt-1 h-12 sm:h-[38px]" placeholder="Ex. : Orange Côte d'Ivoire" /></Field>
          <Field id="app-position" label="Poste *"><input id="app-position" required value={f.position} onChange={(e) => set("position", e.target.value)} className="input mt-1 h-12 sm:h-[38px]" placeholder="Ex. : Analyste data" /></Field>
          <div className="sm:col-span-2"><Field id="app-link" label="Lien de l'offre"><input id="app-link" type="url" value={f.link} onChange={(e) => set("link", e.target.value)} className="input mt-1 h-12 sm:h-[38px]" placeholder="https://…" /></Field></div>
          <Field id="app-status" label="Statut">
            <select id="app-status" value={f.status} onChange={(e) => set("status", e.target.value as StatusId)} className="input mt-1 h-12 sm:h-[38px] py-0">{STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
          </Field>
          <Field id="app-applied" label="Date de candidature"><input id="app-applied" type="date" value={f.appliedAt} onChange={(e) => set("appliedAt", e.target.value)} className="input mt-1 h-12 sm:h-[38px]" /></Field>
          <Field id="app-followup" label="Date de relance"><input id="app-followup" type="date" value={f.followUpAt} onChange={(e) => set("followUpAt", e.target.value)} className="input mt-1 h-12 sm:h-[38px]" /></Field>
          <Field id="app-cv" label="CV envoyé">
            <select id="app-cv" value={f.cvId} onChange={(e) => set("cvId", e.target.value)} className="input mt-1 h-12 sm:h-[38px] py-0"><option value="">Aucun</option>{cvs.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
          </Field>
          <div className="sm:col-span-2"><Field id="app-letter" label="Lettre envoyée">
            <select id="app-letter" value={f.letterId} onChange={(e) => set("letterId", e.target.value)} className="input mt-1 h-12 sm:h-[38px] py-0"><option value="">Aucune</option>{letters.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
          </Field></div>
          <div className="sm:col-span-2"><Field id="app-notes" label="Notes"><textarea id="app-notes" rows={3} value={f.notes} onChange={(e) => set("notes", e.target.value)} className="input mt-1 h-auto py-2.5" placeholder="Contact, salaire proposé, questions à poser…" /></Field></div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {state.id && <Btn type="button" variant="ghost" onClick={() => setDel(true)} className="text-danger"><Trash2 size={15} /> Supprimer</Btn>}
          {state.id && <Btn type="button" variant="soft" onClick={checklist} data-testid="app-checklist"><ClipboardCheck size={15} /> Checklist du dossier</Btn>}
          {(f.cvId || f.letterId) && (
            <span className="text-[12px] text-ink-secondary">
              {f.cvId && <Link className="text-primary hover:underline" href={`/dashboard/cv?id=${f.cvId}`}>Voir le CV</Link>}{f.cvId && f.letterId && " · "}
              {f.letterId && <Link className="text-primary hover:underline" href={`/dashboard/lettres/editer?id=${f.letterId}`}>Voir la lettre</Link>}
            </span>
          )}
          <Btn type="submit" loading={busy} className="ml-auto" data-testid="save-application">{state.id ? "Enregistrer" : "Ajouter"}</Btn>
        </div>
      </motion.form>
      <ConfirmDialog open={del} title="Supprimer cette candidature ?" text="Sa checklist éventuelle sera aussi supprimée." onCancel={() => setDel(false)} onConfirm={remove} busy={busy} />
    </motion.div>
  );
}
