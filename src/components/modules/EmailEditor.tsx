"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowLeft, Copy, FileDown, FileText, Mail, Save, Send } from "lucide-react";
import { HubTopBar } from "@/components/hub/HubDashboard";
import { EMAIL_FIELDS, EMAIL_TYPES, defaultEmailTitle, generateEmail, mailtoHref, type EmailType } from "@/lib/templates/emails";
import type { Fields, Tone } from "@/lib/templates/common";
import { cn } from "@/lib/cn";
import { CvPrefill, type CvOption } from "./CvPrefill";
import { Btn, Card, Field, Segmented, api, copyText, downloadFile, downloadText, fileSafe, useToast } from "./ui";

export type EmailInitial = { id: string | null; type: EmailType; tone: Tone; title: string; data: Fields };

export function EmailEditor({ initial, cvs }: { initial: EmailInitial; cvs: CvOption[] }) {
  const toast = useToast();
  const [type, setType] = useState<EmailType>(initial.type);
  const [tone, setTone] = useState<Tone>(initial.tone);
  const [title, setTitle] = useState(initial.title);
  const [cvId, setCvId] = useState("");
  const [data, setData] = useState<Fields>(initial.data);
  const [saving, setSaving] = useState(false);
  const idRef = useRef<string | null>(initial.id);
  const defs = EMAIL_FIELDS[type];
  const mail = useMemo(() => generateEmail(type, tone, data), [type, tone, data]);
  const set = (k: string, v: string) => setData((d) => ({ ...d, [k]: v }));
  const copy = async (t: string, what: string) => toast((await copyText(t)) ? "ok" : "err", `${what} copié${what === "Message" || what === "Objet" ? "" : "s"}.`);

  const save = async () => {
    setSaving(true);
    const id = idRef.current;
    const r = await api<{ email?: { id: string } }>(id ? `/api/emails/${id}` : "/api/emails", { method: id ? "PUT" : "POST", body: { type, tone, title: title.trim() || undefined, data } });
    setSaving(false);
    if (!r.ok) return toast("err", r.error);
    if (!id && r.data.email) {
      idRef.current = r.data.email.id;
      window.history.replaceState(null, "", `/dashboard/emails/editer?id=${r.data.email.id}`);
    }
    toast("ok", "E-mail enregistré.");
  };
  const full = `Objet : ${mail.subject}\n\n${mail.body}`;
  const [docx, setDocx] = useState(false);
  const exportDocx = async () => {
    setDocx(true);
    const err = await downloadFile("/api/emails/docx", "e-mail.docx", { type, tone, title: title.trim() || undefined, data });
    setDocx(false);
    toast(err ? "err" : "ok", err ?? "Document Word téléchargé.");
  };

  return (
    <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
      <Link href="/dashboard/emails" className="focus-ring mb-3 inline-flex items-center gap-1.5 rounded text-[13px] font-medium text-primary hover:underline"><ArrowLeft size={15} /> Tous mes e-mails</Link>
      <HubTopBar title={EMAIL_TYPES.find((t) => t.id === type)!.label} subtitle="Objet + message prêts à copier ou à ouvrir dans ta messagerie." />
      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <div role="tablist" aria-label="Type d'e-mail" className="flex flex-wrap gap-1.5">
              {EMAIL_TYPES.map((t) => (
                <button key={t.id} role="tab" aria-selected={type === t.id} onClick={() => setType(t.id)} className={cn("focus-ring rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors", type === t.id ? "bg-primary text-white" : "bg-primary-tile text-primary-deep hover:bg-primary-muted")}>{t.short}</button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-[12.5px] font-semibold text-ink-secondary">Ton</span>
              <Segmented label="Ton" value={tone} onChange={setTone} options={[{ id: "FORMEL", label: "Formel" }, { id: "STANDARD", label: "Standard" }]} />
            </div>
          </div>
          <CvPrefill cvs={cvs} cvId={cvId} onCvId={setCvId} keys={["nom", "telephone", "poste"]} onFill={(f) => setData((d) => ({ ...f, ...Object.fromEntries(Object.entries(d).filter(([, v]) => v?.trim())) }))} />
          <Field id="email-title" label="Titre (pour retrouver ce brouillon)">
            <input id="email-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={defaultEmailTitle(type, data)} className="input mt-1 h-[38px]" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            {defs.map((d) => (
              <div key={d.key} className={d.textarea ? "sm:col-span-2" : ""}>
                <Field id={`m-${d.key}`} label={d.label}>
                  {d.textarea ? (
                    <textarea id={`m-${d.key}`} rows={3} value={data[d.key] ?? ""} onChange={(e) => set(d.key, e.target.value)} placeholder={d.placeholder} className="input mt-1 h-auto py-2.5" />
                  ) : (
                    <input id={`m-${d.key}`} type={d.type ?? "text"} value={data[d.key] ?? ""} onChange={(e) => set(d.key, e.target.value)} placeholder={d.placeholder} className="input mt-1 h-[38px]" />
                  )}
                </Field>
              </div>
            ))}
          </div>
        </Card>

        <div className="min-w-0 xl:sticky xl:top-4 xl:self-start">
          <div className="mb-3 flex flex-wrap gap-2">
            <Btn onClick={save} loading={saving} data-testid="save-email"><Save size={16} /> Enregistrer</Btn>
            <Btn variant="ghost" onClick={() => copy(full, "Objet et message")} data-testid="copy-email"><Copy size={16} /> Tout copier</Btn>
            <a href={mailtoHref(mail)} data-testid="mailto" className="focus-ring inline-flex h-10 items-center gap-2 rounded-lg border border-primary/50 bg-white px-4 text-[14px] font-medium text-primary-deep hover:bg-primary-muted"><Send size={16} /> Ouvrir ma messagerie</a>
            <Btn variant="ghost" onClick={() => downloadText(full, `${fileSafe(title || defaultEmailTitle(type, data))}.txt`)}><FileDown size={16} /> .txt</Btn>
            <Btn variant="ghost" onClick={exportDocx} loading={docx} data-testid="email-docx" title="Télécharger en Word (.docx)"><FileText size={16} /> Word</Btn>
          </div>
          <article data-testid="email-preview" className="overflow-hidden rounded-xl border border-[#E8E3F5] bg-white shadow-[0_10px_40px_-12px_rgba(76,47,175,0.3)]">
            <div className="flex items-center gap-2 border-b border-line bg-surface-2 px-4 py-2.5 text-[12px] font-semibold text-ink-secondary"><Mail size={15} className="text-primary" /> Nouveau message</div>
            <dl className="divide-y divide-line text-[13px]">
              <div className="flex gap-3 px-4 py-2.5"><dt className="w-14 shrink-0 text-ink-secondary">À</dt><dd className="min-w-0 truncate">{mail.to || <span className="text-ink-secondary/60">destinataire@exemple.com</span>}</dd></div>
              <div className="flex items-start gap-3 px-4 py-2.5">
                <dt className="w-14 shrink-0 text-ink-secondary">Objet</dt>
                <dd className="min-w-0 flex-1 font-semibold" data-testid="email-subject">{mail.subject}</dd>
                <button onClick={() => copy(mail.subject, "Objet")} aria-label="Copier l'objet" className="focus-ring grid h-7 w-7 shrink-0 place-items-center rounded-md text-ink-secondary hover:bg-primary-muted hover:text-primary"><Copy size={14} /></button>
              </div>
            </dl>
            <div className="relative border-t border-line px-4 py-4">
              <button onClick={() => copy(mail.body, "Message")} aria-label="Copier le message" className="focus-ring absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-md text-ink-secondary hover:bg-primary-muted hover:text-primary"><Copy size={14} /></button>
              <pre className="whitespace-pre-wrap pr-8 font-sans text-[13px] leading-relaxed text-ink" data-testid="email-body">{mail.body}</pre>
            </div>
          </article>
        </div>
      </div>
    </main>
  );
}
