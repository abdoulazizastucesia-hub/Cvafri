"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowLeft, Copy, Download, FileDown, FileText, Save } from "lucide-react";
import { HubTopBar } from "@/components/hub/HubDashboard";
import { LETTER_FIELDS, LETTER_TYPES, defaultLetterTitle, generateLetter, letterToText, type LetterDoc, type LetterType } from "@/lib/templates/letters";
import { todayIso, type Fields, type Tone } from "@/lib/templates/common";
import { cn } from "@/lib/cn";
import { CvPrefill, type CvOption } from "./CvPrefill";
import { Btn, Card, Field, Segmented, api, copyText, downloadFile, downloadPdf, downloadText, fileSafe, useToast } from "./ui";

export type LetterInitial = { id: string | null; type: LetterType; tone: Tone; title: string; cvId: string | null; data: Fields };

export function LetterEditor({ initial, cvs }: { initial: LetterInitial; cvs: CvOption[] }) {
  const toast = useToast();
  const [type, setType] = useState<LetterType>(initial.type);
  const [tone, setTone] = useState<Tone>(initial.tone);
  const [title, setTitle] = useState(initial.title);
  const [cvId, setCvId] = useState(initial.cvId ?? "");
  const [data, setData] = useState<Fields>({ date: todayIso(), ...initial.data });
  const [saving, setSaving] = useState(false);
  const [pdf, setPdf] = useState(false);
  const idRef = useRef<string | null>(initial.id);

  const defs = LETTER_FIELDS[type];
  const groups = useMemo(() => [...new Set(defs.map((d) => d.group))], [defs]);
  const doc = useMemo(() => generateLetter(type, tone, data), [type, tone, data]);
  const set = (k: string, v: string) => setData((d) => ({ ...d, [k]: v }));
  const payload = () => ({ type, tone, title: title.trim() || undefined, cvId: cvId || null, data });

  const save = async () => {
    setSaving(true);
    const id = idRef.current;
    const r = await api<{ letter?: { id: string } }>(id ? `/api/letters/${id}` : "/api/letters", { method: id ? "PUT" : "POST", body: payload() });
    setSaving(false);
    if (!r.ok) return toast("err", r.error);
    if (!id && r.data.letter) {
      idRef.current = r.data.letter.id;
      window.history.replaceState(null, "", `/dashboard/lettres/editer?id=${r.data.letter.id}`);
    }
    toast("ok", "Lettre enregistrée.");
  };

  const exportPdf = async () => {
    setPdf(true);
    const err = await downloadPdf("/api/letters/pdf", "lettre.pdf", payload());
    setPdf(false);
    toast(err ? "err" : "ok", err ?? "PDF téléchargé.");
  };
  const [docx, setDocx] = useState(false);
  const exportDocx = async () => {
    setDocx(true);
    const err = await downloadFile("/api/letters/docx", "lettre.docx", payload());
    setDocx(false);
    toast(err ? "err" : "ok", err ?? "Document Word téléchargé.");
  };
  const text = () => letterToText(doc);
  const name = fileSafe(title || defaultLetterTitle(type, data));

  return (
    <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
      <Link href="/dashboard/lettres" className="focus-ring mb-3 inline-flex items-center gap-1.5 rounded text-[13px] font-medium text-primary hover:underline"><ArrowLeft size={15} /> Toutes mes lettres</Link>
      <HubTopBar title={LETTER_TYPES.find((t) => t.id === type)!.label} subtitle="Formulaire guidé, aperçu en direct — aucun texte n'est envoyé à une IA." />

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <div role="tablist" aria-label="Type de lettre" className="flex flex-wrap gap-1.5">
              {LETTER_TYPES.map((t) => (
                <button key={t.id} role="tab" aria-selected={type === t.id} onClick={() => setType(t.id)} className={cn("focus-ring rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors", type === t.id ? "bg-primary text-white" : "bg-primary-tile text-primary-deep hover:bg-primary-muted")}>{t.short}</button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-[12.5px] font-semibold text-ink-secondary">Ton</span>
              <Segmented label="Ton" value={tone} onChange={setTone} options={[{ id: "FORMEL", label: "Formel" }, { id: "STANDARD", label: "Standard" }]} />
            </div>
          </div>
          {type !== "RECOMMANDATION" && <CvPrefill cvs={cvs} cvId={cvId} onCvId={setCvId} keys={defs.map((d) => d.key)} onFill={(f) => setData((d) => ({ ...Object.fromEntries(Object.entries(f).filter(([k]) => !d[k]?.trim())), ...Object.fromEntries(Object.entries(d).filter(([, v]) => v?.trim())) }))} />}
          <Field id="letter-title" label="Titre (pour retrouver ce document)">
            <input id="letter-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={defaultLetterTitle(type, data)} className="input mt-1 h-[38px]" />
          </Field>
          {groups.map((g) => (
            <fieldset key={g}>
              <legend className="text-[13px] font-bold uppercase tracking-wide text-primary-deep">{g}</legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {defs.filter((d) => d.group === g).map((d) => (
                  <div key={d.key} className={d.textarea ? "sm:col-span-2" : ""}>
                    <Field id={`f-${d.key}`} label={d.label} hint={d.help}>
                      {d.textarea ? (
                        <textarea id={`f-${d.key}`} rows={3} value={data[d.key] ?? ""} onChange={(e) => set(d.key, e.target.value)} placeholder={d.placeholder} className="input mt-1 h-auto py-2.5" />
                      ) : (
                        <input id={`f-${d.key}`} type={d.type ?? "text"} value={data[d.key] ?? ""} onChange={(e) => set(d.key, e.target.value)} placeholder={d.placeholder} className="input mt-1 h-[38px]" />
                      )}
                    </Field>
                  </div>
                ))}
              </div>
            </fieldset>
          ))}
        </Card>

        <div className="min-w-0 xl:sticky xl:top-4 xl:self-start">
          <div className="mb-3 flex flex-wrap gap-2">
            <Btn onClick={save} loading={saving} data-testid="save-letter"><Save size={16} /> Enregistrer</Btn>
            <Btn variant="ghost" onClick={async () => toast((await copyText(text())) ? "ok" : "err", "Lettre copiée dans le presse-papiers.")}><Copy size={16} /> Copier</Btn>
            <Btn variant="ghost" onClick={() => downloadText(text(), `${name}.txt`)} data-testid="letter-txt"><FileDown size={16} /> .txt</Btn>
            <Btn variant="ghost" onClick={exportPdf} loading={pdf} data-testid="letter-pdf"><Download size={16} /> PDF</Btn>
            <Btn variant="ghost" onClick={exportDocx} loading={docx} data-testid="letter-docx" title="Télécharger en Word (.docx)"><FileText size={16} /> Word</Btn>
          </div>
          <LetterPaper doc={doc} />
        </div>
      </div>
    </main>
  );
}

export function LetterPaper({ doc }: { doc: LetterDoc }) {
  return (
    <article data-testid="letter-preview" className="relative overflow-hidden rounded-xl bg-white px-7 pb-8 pt-8 text-[12px] leading-[1.55] text-ink shadow-[0_10px_40px_-12px_rgba(76,47,175,0.35),0_1px_3px_rgba(15,18,56,0.06)] sm:px-10">
      <span className="absolute inset-x-0 top-0 h-1.5 bg-primary" />
      <div>{doc.sender.map((l, i) => <p key={i} className={i === 0 ? "text-[13.5px] font-bold text-primary-deep" : "text-[11.5px]"}>{l}</p>)}</div>
      <div className="ml-auto mt-4 w-[52%] text-[11.5px]">{doc.recipient.map((l, i) => <p key={i} className={i === 0 ? "font-semibold" : ""}>{l}</p>)}</div>
      <p className="ml-auto mt-3 w-[52%] text-[11.5px]">{doc.placeDate}</p>
      <p className="mt-5 font-bold">Objet : {doc.objet}</p>
      <p className="mt-4">{doc.salutation}</p>
      {doc.paragraphs.map((p, i) => <p key={i} className="mt-2.5 text-justify">{p}</p>)}
      <p className="mt-2.5 text-justify">{doc.closing}</p>
      <div className="ml-auto mt-6 w-[52%]">{doc.signature.map((l, i) => <p key={i} className={i === 0 ? "font-bold" : "text-[11px] text-ink-secondary"}>{l}</p>)}</div>
    </article>
  );
}
