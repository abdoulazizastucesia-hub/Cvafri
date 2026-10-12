"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowLeft, Copy, Download, FileDown, FileText, Save } from "lucide-react";
import { HubTopBar } from "@/components/hub/HubDashboard";
import { LETTER_FIELDS, LETTER_TYPES, defaultLetterTitle, generateLetter, letterToText, type LetterDoc, type LetterType } from "@/lib/templates/letters";
import { todayIso, type Fields, type Tone } from "@/lib/templates/common";
import { cn } from "@/lib/cn";
import { CvPrefill, type CvOption } from "./CvPrefill";
import { Btn, Card, Field, Segmented, api, copyText, downloadFile, downloadPdf, downloadText, fileSafe, useToast, MobileDocBar } from "./ui";
import { Sheet } from "@/components/ui/Sheet";

export type LetterInitial = { id: string | null; type: LetterType; tone: Tone; title: string; cvId: string | null; data: Fields };

export function LetterEditor({ initial, cvs }: { initial: LetterInitial; cvs: CvOption[] }) {
  const toast = useToast();
  const [type, setType] = useState<LetterType>(initial.type);
  const [tone, setTone] = useState<Tone>(initial.tone);
  const [title, setTitle] = useState(initial.title);
  const [sheet, setSheet] = useState(false);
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
    <main className="px-4 pb-28 pt-4 sm:px-8 sm:pt-6 lg:pb-10 lg:pl-8 lg:pr-9 lg:pt-7">
      <Link href="/dashboard/lettres" className="focus-ring mb-2 inline-flex min-h-[44px] items-center gap-1.5 rounded text-[15px] font-medium text-primary hover:underline sm:mb-3 sm:min-h-0 sm:text-[13px]"><ArrowLeft size={15} /> Toutes mes lettres</Link>
      <HubTopBar title={LETTER_TYPES.find((t) => t.id === type)!.label} subtitle="Formulaire guidé, aperçu en direct — aucun texte n'est envoyé à une IA." />

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <div role="tablist" aria-label="Type de lettre" className="no-scrollbar -mx-1 flex w-[calc(100%+8px)] min-w-0 gap-1.5 overflow-x-auto px-1 sm:mx-0 sm:w-auto sm:flex-wrap sm:overflow-visible sm:px-0">
              {LETTER_TYPES.map((t) => (
                <button key={t.id} role="tab" aria-selected={type === t.id} onClick={() => setType(t.id)} className={cn("focus-ring shrink-0 whitespace-nowrap rounded-full px-4 py-3 text-[14px] font-semibold transition-colors sm:px-3 sm:py-1.5 sm:text-[12.5px]", type === t.id ? "bg-primary text-white" : "bg-primary-tile text-primary-deep hover:bg-primary-muted")}>{t.short}</button>
              ))}
            </div>
            <div className="flex w-full items-center justify-between gap-2 sm:ml-auto sm:w-auto sm:justify-start">
              <span className="text-[14px] font-semibold text-ink-secondary sm:text-[12.5px]">Ton</span>
              <Segmented label="Ton" value={tone} onChange={setTone} options={[{ id: "FORMEL", label: "Formel" }, { id: "STANDARD", label: "Standard" }]} />
            </div>
          </div>
          {type !== "RECOMMANDATION" && <CvPrefill cvs={cvs} cvId={cvId} onCvId={setCvId} keys={defs.map((d) => d.key)} onFill={(f) => setData((d) => ({ ...Object.fromEntries(Object.entries(f).filter(([k]) => !d[k]?.trim())), ...Object.fromEntries(Object.entries(d).filter(([, v]) => v?.trim())) }))} />}
          <Field id="letter-title" label="Titre (pour retrouver ce document)">
            <input id="letter-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={defaultLetterTitle(type, data)} className="input mt-1 h-12 sm:h-[38px]" />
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
                        <input id={`f-${d.key}`} type={d.type ?? "text"} value={data[d.key] ?? ""} onChange={(e) => set(d.key, e.target.value)} placeholder={d.placeholder} className="input mt-1 h-12 sm:h-[38px]" />
                      )}
                    </Field>
                  </div>
                ))}
              </div>
            </fieldset>
          ))}
        </Card>

        <div className="hidden min-w-0 lg:block xl:sticky xl:top-4 xl:self-start">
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
      <MobileDocBar onSave={save} saving={saving} onPreview={() => setSheet(true)} />
      <Sheet open={sheet} onClose={() => setSheet(false)} full title="Aperçu de la lettre" testid="letter-sheet"
        footer={<div className="grid grid-cols-2 gap-2">
          <Btn onClick={exportPdf} loading={pdf} className="h-12"><Download size={16} /> PDF</Btn>
          <Btn variant="ghost" onClick={exportDocx} loading={docx} className="h-12"><FileText size={16} /> Word</Btn>
          <Btn variant="ghost" onClick={async () => toast((await copyText(text())) ? "ok" : "err", "Lettre copiée dans le presse-papiers.")} className="h-12"><Copy size={16} /> Copier</Btn>
          <Btn variant="ghost" onClick={() => downloadText(text(), `${name}.txt`)} className="h-12"><FileDown size={16} /> .txt</Btn>
        </div>}>
        <LetterPaper doc={doc} />
      </Sheet>
    </main>
  );
}

export function LetterPaper({ doc }: { doc: LetterDoc }) {
  return (
    <article data-testid="letter-preview" className="relative overflow-hidden rounded-xl bg-white px-5 pb-8 pt-8 text-[13.5px] leading-[1.6] sm:px-7 sm:text-[12px] sm:leading-[1.55] text-ink shadow-[0_10px_40px_-12px_rgba(76,47,175,0.35),0_1px_3px_rgba(15,18,56,0.06)] sm:px-10">
      <span className="absolute inset-x-0 top-0 h-1.5 bg-primary" />
      <div>{doc.sender.map((l, i) => <p key={i} className={i === 0 ? "text-[13.5px] font-bold text-primary-deep" : "text-[13px] sm:text-[11.5px]"}>{l}</p>)}</div>
      <div className="ml-auto mt-4 w-[60%] text-[13px] sm:w-[52%] sm:text-[11.5px]">{doc.recipient.map((l, i) => <p key={i} className={i === 0 ? "font-semibold" : ""}>{l}</p>)}</div>
      <p className="ml-auto mt-3 w-[60%] text-[13px] sm:w-[52%] sm:text-[11.5px]">{doc.placeDate}</p>
      <p className="mt-5 font-bold">Objet : {doc.objet}</p>
      <p className="mt-4">{doc.salutation}</p>
      {doc.paragraphs.map((p, i) => <p key={i} className="mt-2.5 text-justify">{p}</p>)}
      <p className="mt-2.5 text-justify">{doc.closing}</p>
      <div className="ml-auto mt-6 w-[52%]">{doc.signature.map((l, i) => <p key={i} className={i === 0 ? "font-bold" : "text-[12.5px] text-ink-secondary sm:text-[11px]"}>{l}</p>)}</div>
    </article>
  );
}
