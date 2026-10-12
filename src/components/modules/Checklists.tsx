"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, CheckCircle2, ClipboardCheck, Cloud, Loader2, Plus, Trash2 } from "lucide-react";
import { HubTopBar } from "@/components/hub/HubDashboard";
import type { ChecklistItem, ChecklistRow } from "@/lib/applications";
import { CHECKLIST_PRESETS } from "@/lib/tracker";
import { uid } from "@/components/cv/types";
import { cn } from "@/lib/cn";
import { Btn, Card, ConfirmDialog, EmptyState, Field, api, useToast } from "./ui";

type AppOpt = { id: string; company: string; position: string };
const pct = (items: ChecklistItem[]) => (items.length ? Math.round((items.filter((i) => i.done).length / items.length) * 100) : 0);

export function Checklists({ initial, applications, initialId }: { initial: ChecklistRow[]; applications: AppOpt[]; initialId: string | null }) {
  const toast = useToast();
  const router = useRouter();
  const [lists, setLists] = useState<ChecklistRow[]>(initial);
  const [sel, setSel] = useState<string | null>(initialId && initial.some((c) => c.id === initialId) ? initialId : initial[0]?.id ?? null);
  const [creating, setCreating] = useState(initial.length === 0);
  const current = lists.find((c) => c.id === sel) ?? null;

  const create = async (title: string, presetId: string, applicationId: string) => {
    const preset = CHECKLIST_PRESETS.find((p) => p.id === presetId) ?? CHECKLIST_PRESETS[0];
    const items = preset.items.map((label) => ({ id: uid(), label, done: false }));
    const r = await api<{ checklist: { id: string } }>("/api/checklists", { method: "POST", body: { title, items, applicationId: applicationId || null } });
    if (!r.ok) return toast("err", r.error);
    const app = applications.find((a) => a.id === applicationId);
    setLists((l) => [{ id: r.data.checklist.id, title, items, applicationId: applicationId || null, application: app ? { company: app.company, position: app.position } : null, updatedAt: new Date().toISOString() }, ...l]);
    setSel(r.data.checklist.id);
    setCreating(false);
    toast("ok", "Checklist créée.");
    router.refresh();
  };

  return (
    <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
      <HubTopBar title="Checklist dossier" subtitle="Vérifie que ton dossier est complet avant l'envoi : diplômes, casier judiciaire, certificat de nationalité…" />
      <div className="mt-6 grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card className="h-fit p-4 sm:p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">Mes dossiers</h2>
            <Btn variant="soft" className="h-11 px-3 text-[14px] sm:h-8 sm:text-[12.5px]" onClick={() => setCreating(true)} data-testid="new-checklist"><Plus size={14} /> Nouveau</Btn>
          </div>
          <ul className="mt-3 space-y-2" data-testid="checklist-list">
            {lists.map((c) => {
              const p = pct(c.items);
              return (
                <li key={c.id}>
                  <button onClick={() => { setSel(c.id); setCreating(false); }} className={cn("focus-ring w-full rounded-xl border p-3 text-left transition-colors", sel === c.id && !creating ? "border-primary/50 bg-primary-tile" : "border-[#EEEBF3] hover:bg-surface-2")}>
                    <p className="truncate text-[13.5px] font-semibold text-ink">{c.title}</p>
                    {c.application && <p className="truncate text-[11.5px] text-ink-secondary">{c.application.company} — {c.application.position}</p>}
                    <div className="mt-2 flex items-center gap-2">
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EEEAF8]"><span className={cn("block h-full rounded-full", p === 100 ? "bg-success" : "bg-primary")} style={{ width: `${p}%` }} /></span>
                      <span className="font-mono text-[11px] text-ink-secondary">{p} %</span>
                    </div>
                  </button>
                </li>
              );
            })}
            {!lists.length && <li className="text-[12.5px] text-ink-secondary">Aucune checklist pour l&apos;instant.</li>}
          </ul>
        </Card>
        {creating ? (
          <NewChecklist applications={applications.filter((a) => !lists.some((l) => l.applicationId === a.id))} onCreate={create} onCancel={lists.length ? () => setCreating(false) : undefined} />
        ) : current ? (
          <ChecklistEditor key={current.id} list={current} applications={applications} lists={lists}
            onChange={(c) => setLists((ls) => ls.map((x) => (x.id === c.id ? c : x)))}
            onDeleted={() => { setLists((ls) => ls.filter((x) => x.id !== current.id)); setSel(lists.find((x) => x.id !== current.id)?.id ?? null); router.refresh(); }} />
        ) : (
          <Card><EmptyState icon={ClipboardCheck} title="Aucune checklist" text="Crée une checklist pour suivre les pièces de ton dossier." /></Card>
        )}
      </div>
    </main>
  );
}

function NewChecklist({ applications, onCreate, onCancel }: { applications: AppOpt[]; onCreate: (title: string, preset: string, app: string) => void; onCancel?: () => void }) {
  const [title, setTitle] = useState("");
  const [preset, setPreset] = useState(CHECKLIST_PRESETS[0].id);
  const [app, setApp] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Card>
      <h2 className="text-[18px] font-semibold">Nouvelle checklist</h2>
      <form className="mt-4 space-y-4" onSubmit={async (e) => { e.preventDefault(); setBusy(true); await onCreate(title.trim() || "Mon dossier de candidature", preset, app); setBusy(false); }}>
        <Field id="cl-title" label="Titre"><input id="cl-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex. : Dossier concours ENAREF" className="input mt-1 h-12 sm:h-[38px]" /></Field>
        <div>
          <p className="text-[13px] font-semibold">Modèle de départ</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {CHECKLIST_PRESETS.map((p) => (
              <label key={p.id} className={cn("cursor-pointer rounded-xl border p-3 transition-colors", preset === p.id ? "border-primary bg-primary-tile" : "border-[#EEEBF3] hover:bg-surface-2")}>
                <input type="radio" name="preset" value={p.id} checked={preset === p.id} onChange={() => setPreset(p.id)} className="sr-only" />
                <span className="block text-[13.5px] font-semibold text-ink">{p.label}</span>
                <span className="mt-0.5 block text-[11.5px] text-ink-secondary">{p.items.length} pièces · {p.items.slice(0, 3).join(", ")}…</span>
              </label>
            ))}
          </div>
        </div>
        <Field id="cl-app" label="Lier à une candidature (facultatif)">
          <select id="cl-app" value={app} onChange={(e) => setApp(e.target.value)} className="input mt-1 h-12 sm:h-[38px] py-0">
            <option value="">Aucune</option>
            {applications.map((a) => <option key={a.id} value={a.id}>{a.company} — {a.position}</option>)}
          </select>
        </Field>
        <div className="flex gap-2">
          <Btn type="submit" loading={busy} data-testid="create-checklist">Créer la checklist</Btn>
          {onCancel && <Btn type="button" variant="ghost" onClick={onCancel}>Annuler</Btn>}
        </div>
      </form>
    </Card>
  );
}

function ChecklistEditor({ list, applications, lists, onChange, onDeleted }: { list: ChecklistRow; applications: AppOpt[]; lists: ChecklistRow[]; onChange: (c: ChecklistRow) => void; onDeleted: () => void }) {
  const toast = useToast();
  const [state, setState] = useState<ChecklistRow>(list);
  const [newItem, setNewItem] = useState("");
  const [saving, setSaving] = useState<"idle" | "saving" | "saved">("idle");
  const [del, setDel] = useState(false);
  const first = useRef(true);
  const p = pct(state.items);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    onChange(state);
    setSaving("saving");
    const t = window.setTimeout(async () => {
      const r = await api(`/api/checklists/${state.id}`, { method: "PUT", body: { title: state.title || "Dossier", items: state.items, applicationId: state.applicationId } });
      setSaving(r.ok ? "saved" : "idle");
      if (!r.ok) toast("err", r.error);
    }, 500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const setItems = (items: ChecklistItem[]) => setState((s) => ({ ...s, items }));
  const addPreset = (id: string) => {
    const preset = CHECKLIST_PRESETS.find((x) => x.id === id);
    if (!preset) return;
    const have = new Set(state.items.map((i) => i.label.toLowerCase()));
    setItems([...state.items, ...preset.items.filter((l) => !have.has(l.toLowerCase())).map((label) => ({ id: uid(), label, done: false }))]);
  };
  const appOptions = useMemo(() => applications.filter((a) => a.id === state.applicationId || !lists.some((l) => l.applicationId === a.id)), [applications, lists, state.applicationId]);

  return (
    <Card>
      <div className="flex flex-wrap items-start gap-4">
        <div className="min-w-0 flex-1 basis-full sm:basis-0">
          <label htmlFor="cl-edit-title" className="sr-only">Titre</label>
          <input id="cl-edit-title" value={state.title} onChange={(e) => setState((s) => ({ ...s, title: e.target.value }))} className="min-h-[44px] w-full rounded-lg border border-transparent bg-transparent px-1 text-[20px] font-bold text-ink hover:border-line focus:border-primary focus:outline-none" />
          <div className="mt-1 flex flex-wrap items-center gap-2 px-1 text-[12.5px] text-ink-secondary">
            <select aria-label="Candidature liée" value={state.applicationId ?? ""} onChange={(e) => { const a = applications.find((x) => x.id === e.target.value); setState((s) => ({ ...s, applicationId: e.target.value || null, application: a ? { company: a.company, position: a.position } : null })); }} className="input h-11 w-full py-0 text-base sm:h-8 sm:w-auto sm:max-w-[260px] sm:text-[12.5px]">
              <option value="">Aucune candidature liée</option>
              {appOptions.map((a) => <option key={a.id} value={a.id}>{a.company} — {a.position}</option>)}
            </select>
            <span className="inline-flex items-center gap-1" data-testid="cl-save-state">{saving === "saving" ? <><Loader2 size={13} className="animate-spin" /> Enregistrement…</> : saving === "saved" ? <><Cloud size={13} /> Enregistré</> : null}</span>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-primary-tile px-4 py-3">
          <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="#E4DEFA" strokeWidth="4" />
            <motion.circle cx="18" cy="18" r="15.5" fill="none" stroke={p === 100 ? "#22B04B" : "#6236E8"} strokeWidth="4" strokeLinecap="round" strokeDasharray={97.4} animate={{ strokeDashoffset: 97.4 * (1 - p / 100) }} transition={{ duration: 0.5 }} />
          </svg>
          <div>
            <p className="font-mono text-[24px] font-semibold leading-none text-ink" data-testid="cl-progress">{p} %</p>
            <p className="mt-1 text-[14px] text-ink-secondary sm:text-[12px]">{state.items.filter((i) => i.done).length}/{state.items.length} pièces prêtes</p>
          </div>
        </div>
      </div>
      {p === 100 && state.items.length > 0 && <p className="mt-4 flex items-center gap-2 rounded-lg bg-success-bg px-3 py-2 text-[13px] font-semibold text-success-text"><CheckCircle2 size={16} /> Dossier complet : tu peux envoyer ta candidature !</p>}
      <ul className="mt-5 divide-y divide-line rounded-xl border border-[#EEEBF3]" data-testid="cl-items">
        {state.items.map((it) => (
          <li key={it.id} className="group flex items-center gap-3 px-3 py-2.5">
            <button role="checkbox" aria-checked={it.done} aria-label={it.label} onClick={() => setItems(state.items.map((x) => (x.id === it.id ? { ...x, done: !x.done } : x)))} className="focus-ring group/cb -my-2 -ml-2.5 grid h-11 w-11 shrink-0 place-items-center rounded-lg">
              <span className={cn("grid h-6 w-6 place-items-center rounded-md border-2 transition-colors", it.done ? "border-primary bg-primary text-white" : "border-[#D5CEEA] bg-white group-hover/cb:border-primary")}>{it.done && <Check size={14} strokeWidth={3} />}</span>
            </button>
            <input aria-label="Libellé" value={it.label} onChange={(e) => setItems(state.items.map((x) => (x.id === it.id ? { ...x, label: e.target.value } : x)))} onBlur={(e) => !e.target.value.trim() && setItems(state.items.filter((x) => x.id !== it.id))} className={cn("min-h-[44px] min-w-0 flex-1 rounded bg-transparent px-1 py-1 text-base sm:min-h-0 sm:text-[14px] focus:bg-surface-2 focus:outline-none", it.done && "text-ink-secondary line-through")} />
            <button onClick={() => setItems(state.items.filter((x) => x.id !== it.id))} aria-label={`Retirer ${it.label}`} className="focus-ring grid h-11 w-11 place-items-center rounded-lg text-ink-secondary opacity-60 sm:h-8 sm:w-8 hover:bg-danger/5 hover:text-danger group-hover:opacity-100"><Trash2 size={14} /></button>
          </li>
        ))}
      </ul>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!newItem.trim()) return; setItems([...state.items, { id: uid(), label: newItem.trim().slice(0, 160), done: false }]); setNewItem(""); }}>
        <label htmlFor="cl-new" className="sr-only">Nouvelle pièce</label>
        <input id="cl-new" value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="Ajouter une pièce (ex. : Certificat de résidence)" className="input h-12 min-w-0 sm:h-10" />
        <Btn type="submit" className="h-12 shrink-0 sm:h-10" variant="soft" data-testid="cl-add"><Plus size={16} /> Ajouter</Btn>
      </form>
      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <label htmlFor="cl-preset" className="text-[14px] font-semibold sm:text-[12.5px] text-ink-secondary">Compléter avec un modèle :</label>
        <select id="cl-preset" defaultValue="" onChange={(e) => { addPreset(e.target.value); e.target.value = ""; }} className="input h-11 w-full py-0 text-base sm:h-9 sm:w-auto sm:text-[13px]">
          <option value="" disabled>Choisir…</option>
          {CHECKLIST_PRESETS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
        </select>
        <Btn variant="ghost" className="w-full text-danger sm:ml-auto sm:w-auto" onClick={() => setDel(true)}><Trash2 size={15} /> Supprimer la checklist</Btn>
      </div>
      <ConfirmDialog open={del} title="Supprimer cette checklist ?" text="Cette action est définitive." onCancel={() => setDel(false)} onConfirm={async () => { const r = await api(`/api/checklists/${state.id}`, { method: "DELETE" }); setDel(false); if (!r.ok) return toast("err", r.error); toast("ok", "Checklist supprimée."); onDeleted(); }} />
    </Card>
  );
}
