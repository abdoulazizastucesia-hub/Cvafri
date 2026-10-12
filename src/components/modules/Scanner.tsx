"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  BriefcaseBusiness, Camera, CheckCircle2, ClipboardCheck, ClipboardPaste, Copy, FileText, ImageUp, ListPlus, Mail, PenLine, Plus, RefreshCw,
  ScanLine, Sparkles, Type, UserRoundPlus, X, XCircle,
} from "lucide-react";
import { HubTopBar } from "@/components/hub/HubDashboard";
import type { OfferFields } from "@/lib/scanner/extract";
import type { Item, ScanComparison } from "@/lib/scanner/compare";
import { cn } from "@/lib/cn";
import { Btn, Card, EmptyState, Field, api, copyText, useToast } from "./ui";

type CvOpt = { id: string; title: string; mode: string };
type Source = "photo" | "image" | "pdf" | "texte";

export const SAMPLE_SCAN = `AVIS DE RECRUTEMENT
Coris Bank International recrute un(e) Comptable confirmé(e)
Lieu d'affectation : Ouagadougou, Burkina Faso
Type de contrat : CDI
Profil recherché :
- Être titulaire d'un BAC+3 minimum en Finance-Comptabilité
- Avoir au moins trois (3) ans d'expérience à un poste similaire
- Maîtrise du SYSCOHADA révisé, de Sage 100 et d'Excel (tableaux croisés dynamiques)
- Déclarations fiscales, états financiers et reporting mensuel
- Rigueur, discrétion et capacité à travailler sous pression
- Bonne maîtrise du français ; l'anglais est un atout (niveau intermédiaire)
Dossier de candidature :
- Lettre de motivation, CV détaillé, copies légalisées des diplômes, attestations de travail, casier judiciaire
Envoyer à recrutement@coris-bank.bf au plus tard le 15 novembre 2026. Réf : CBI-COMPTA-2026`;

const fmtDay = (iso: string) => (iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "");

export function Scanner({ cvs }: { cvs: CvOpt[] }) {
  const toast = useToast();
  const router = useRouter();
  const [source, setSource] = useState<Source>("photo");
  const [text, setText] = useState("");
  const [cvId, setCvId] = useState(cvs[0]?.id ?? "");
  const [progress, setProgress] = useState<{ label: string; pct: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [fields, setFields] = useState<OfferFields | null>(null);
  const [cmp, setCmp] = useState<ScanComparison | null>(null);
  const [pickedSkills, setPickedSkills] = useState<Set<string>>(new Set());
  const [profilIdx, setProfilIdx] = useState<number | null>(null);
  const [act, setAct] = useState<string | null>(null);
  const [appId, setAppId] = useState<string | null>(null);
  const photoIn = useRef<HTMLInputElement>(null);
  const imageIn = useRef<HTMLInputElement>(null);
  const pdfIn = useRef<HTMLInputElement>(null);

  const readFile = async (file: File | undefined, kind: "image" | "pdf") => {
    if (!file) return;
    setProgress({ label: "Préparation…", pct: 1 });
    try {
      const mod = await import("@/lib/scanner/read-file");
      const onP = (label: string, pct: number) => setProgress({ label, pct: Math.max(1, Math.min(100, pct)) });
      const t = kind === "pdf" ? await mod.pdfToText(file, onP) : await mod.imageToText(file, onP);
      if (t.trim().split(/\s+/).length < 5) throw new Error("Texte illisible. Reprends la photo bien à plat, avec plus de lumière.");
      setText(t.trim().slice(0, 20000));
      toast("ok", "Texte lu. Vérifie-le puis lance l'analyse.");
    } catch (e) {
      toast("err", e instanceof Error ? e.message : "Lecture impossible.");
    } finally {
      setProgress(null);
      [photoIn, imageIn, pdfIn].forEach((r) => r.current && (r.current.value = ""));
    }
  };

  const run = async (useFields?: OfferFields) => {
    if (!useFields && text.trim().split(/\s+/).length < 5) return toast("err", "Ajoute le texte de l'offre (photo, PDF ou copier-coller).");
    setBusy(true);
    const r = await api<{ fields: OfferFields; comparison: ScanComparison | null }>("/api/scanner", { method: "POST", body: { text: useFields ? "" : text, cvId: cvId || null, fields: useFields } });
    setBusy(false);
    if (!r.ok) return toast("err", r.error);
    setFields(r.data.fields);
    setCmp(r.data.comparison);
    setPickedSkills(new Set(r.data.comparison?.suggestions.competences ?? []));
    setProfilIdx(null);
    if (!useFields) window.setTimeout(() => document.getElementById("scan-fields")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    else toast("ok", "Correspondance recalculée.");
  };

  const set = <K extends keyof OfferFields>(k: K, v: OfferFields[K]) => setFields((f) => (f ? { ...f, [k]: v } : f));

  const addToCv = async () => {
    if (!cmp || !fields || !cvId) return;
    const profil = profilIdx !== null ? cmp.suggestions.profil[profilIdx] : undefined;
    if (!pickedSkills.size && !profil) return toast("err", "Sélectionne des compétences ou une présentation à ajouter.");
    setAct("cv");
    const r = await api<{ added: string[] }>("/api/scanner/apply", { method: "POST", body: { cvId, addSkills: [...pickedSkills], profil } });
    setAct(null);
    if (!r.ok) return toast("err", r.error);
    toast("ok", `CV mis à jour : ${r.data.added.length} compétence${r.data.added.length > 1 ? "s" : ""} ajoutée${r.data.added.length > 1 ? "s" : ""}${profil ? " + présentation" : ""}.`);
    run(fields);
  };

  const createLetter = async () => {
    if (!fields) return;
    setAct("lettre");
    const okSkills = cmp?.hard.filter((h) => h.ok).map((h) => h.label) ?? fields.hardSkills;
    const r = await api<{ letter: { id: string } }>("/api/letters", {
      method: "POST",
      body: {
        type: "MOTIVATION", tone: "FORMEL", cvId: cvId || null,
        title: `Lettre — ${fields.poste || "candidature"}${fields.entreprise ? ` (${fields.entreprise})` : ""}`.slice(0, 120),
        data: {
          poste: fields.poste, entreprise: fields.entreprise, reference: fields.reference, adresseDest: fields.adresse,
          destinataire: "Monsieur le Directeur des Ressources Humaines", competences: okSkills.slice(0, 5).join(", "),
          diplome: fields.diplome.slice(0, 200), lieu: fields.lieu.split(",")[0] ?? "",
        },
      },
    });
    setAct(null);
    if (!r.ok) return toast("err", r.error);
    router.push(`/dashboard/lettres/editer?id=${r.data.letter.id}`);
  };

  const addToTracker = async () => {
    if (!fields) return;
    if (!fields.entreprise || !fields.poste) return toast("err", "Renseigne l'entreprise et le poste ci-dessus.");
    setAct("tracker");
    const notes = [
      fields.dateLimite && `Date limite : ${fmtDay(fields.dateLimite)}`,
      fields.lieu && `Lieu : ${fields.lieu}`, fields.contrat && `Contrat : ${fields.contrat}`, fields.reference && `Référence : ${fields.reference}`,
      fields.emails.length && `Postuler : ${fields.emails.join(", ")}`, fields.adresse && `Dépôt : ${fields.adresse}`,
      fields.documents.length && `Dossier : ${fields.documents.join(", ")}`,
    ].filter(Boolean).join("\n");
    const r = await api<{ application: { id: string } }>("/api/applications", {
      method: "POST",
      body: { company: fields.entreprise.slice(0, 120), position: fields.poste.slice(0, 120), link: fields.lien, status: "A_POSTULER", followUpAt: fields.dateLimite, notes, cvId: cvId || null },
    });
    setAct(null);
    if (!r.ok) return toast("err", r.error);
    setAppId(r.data.application.id);
    toast("ok", "Ajoutée au tracker (colonne « À postuler »).");
  };

  const createChecklist = async () => {
    if (!cmp) return;
    setAct("checklist");
    const items = cmp.checklist.map((label, i) => ({ id: `d${i}`, label: label.slice(0, 160), done: false }));
    const r = await api<{ checklist: { id: string } }>("/api/checklists", {
      method: "POST",
      body: { title: `Dossier — ${fields?.poste || "candidature"}${fields?.entreprise ? ` (${fields.entreprise})` : ""}`.slice(0, 120), items, applicationId: appId },
    });
    setAct(null);
    if (!r.ok) return toast("err", r.error);
    toast("ok", "Checklist du dossier créée.");
  };

  const copy = async (t: string) => { const ok = await copyText(t); toast(ok ? "ok" : "err", ok ? "Copié." : "Copie impossible."); };

  const SOURCES: { id: Source; label: string; icon: typeof Camera; hint: string }[] = [
    { id: "photo", label: "Photo", icon: Camera, hint: "Prends l'annonce en photo" },
    { id: "image", label: "Image", icon: ImageUp, hint: "Capture, JPG, PNG" },
    { id: "pdf", label: "PDF", icon: FileText, hint: "Avis en PDF" },
    { id: "texte", label: "Texte", icon: Type, hint: "Copier-coller" },
  ];
  const pick = (s: Source) => {
    setSource(s);
    if (s === "photo") photoIn.current?.click();
    if (s === "image") imageIn.current?.click();
    if (s === "pdf") pdfIn.current?.click();
    if (s === "texte") window.setTimeout(() => document.getElementById("scan-text")?.focus(), 30);
  };

  const tone = cmp ? (cmp.score >= 75 ? "#22B04B" : cmp.score >= 50 ? "#F5821F" : "#DC2626") : "#6236E8";

  return (
    <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
      <HubTopBar title="Scanner d'offre" subtitle="Photographie ou importe une offre : CVafri en extrait les infos clés et la compare à ton CV." />

      <Card className="mt-6" data-testid="scan-source">
        <h2 className="flex items-center gap-2 text-[17px] font-semibold"><span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-[13px] font-bold text-white">1</span> Ton offre</h2>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          {SOURCES.map((s) => (
            <button key={s.id} type="button" onClick={() => pick(s.id)} data-testid={`src-${s.id}`} disabled={!!progress}
              className={cn("focus-ring flex min-h-[88px] flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-colors disabled:opacity-60",
                source === s.id ? "border-primary bg-primary-muted text-primary" : "border-[#E6E1F2] bg-[#FCFBFF] text-ink hover:border-primary/50")}>
              <s.icon size={24} strokeWidth={1.7} />
              <span className="text-[15px] font-semibold sm:text-[14px]">{s.label}</span>
              <span className="text-[12.5px] leading-tight text-ink-secondary sm:text-[11.5px]">{s.hint}</span>
            </button>
          ))}
        </div>
        <input ref={photoIn} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => readFile(e.target.files?.[0], "image")} data-testid="input-photo" />
        <input ref={imageIn} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => readFile(e.target.files?.[0], "image")} data-testid="input-image" />
        <input ref={pdfIn} type="file" accept="application/pdf" className="hidden" onChange={(e) => readFile(e.target.files?.[0], "pdf")} data-testid="input-pdf" />
        <p className="mt-2.5 text-[13px] text-ink-secondary sm:text-[12px]">La lecture se fait sur ton téléphone : la photo ou le PDF ne sont ni envoyés ni conservés. Image et PDF : 10 Mo max.</p>

        {progress && (
          <div className="mt-4 rounded-xl border border-[#E6DDFB] bg-[#FCFAFE] p-3.5" data-testid="scan-progress" role="status">
            <p className="flex items-center gap-2 text-[14px] font-medium text-ink"><ScanLine size={16} className="animate-pulse text-primary" /> {progress.label}</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#ECE6FB]"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress.pct}%` }} /></div>
          </div>
        )}

        <div className="mt-4">
          <div className="flex items-end justify-between gap-2">
            <label htmlFor="scan-text" className="text-[14px] font-semibold text-ink sm:text-[13px]">Texte de l&apos;offre <span className="font-normal text-ink-secondary">(modifiable)</span></label>
            <button type="button" onClick={() => { setText(SAMPLE_SCAN); setSource("texte"); }} className="focus-ring inline-flex min-h-[44px] items-center gap-1 text-[14px] font-medium text-primary hover:underline sm:min-h-0 sm:text-[12.5px]" data-testid="scan-sample"><ClipboardPaste size={14} /> Exemple</button>
          </div>
          <textarea id="scan-text" value={text} onChange={(e) => setText(e.target.value)} rows={6} maxLength={20000} placeholder="Le texte lu apparaît ici. Tu peux aussi coller l'annonce directement." className="input mt-1 min-h-[140px] py-2.5 text-[15px] leading-relaxed sm:text-[14px]" />
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          {cvs.length ? (
            <Field id="scan-cv" label="Comparer avec">
              <select id="scan-cv" value={cvId} onChange={(e) => setCvId(e.target.value)} className="input mt-1 h-12 py-0 sm:h-[40px]">
                {cvs.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </Field>
          ) : (
            <p className="text-[13.5px] text-ink-secondary">Crée un CV pour obtenir la comparaison. <Link className="font-semibold text-primary" href="/dashboard/cv">Créer un CV</Link></p>
          )}
          <Btn onClick={() => run()} loading={busy} data-testid="scan-analyze" className="h-12 w-full sm:h-10 sm:w-auto"><Sparkles size={16} /> Analyser l&apos;offre</Btn>
        </div>
      </Card>

      {fields && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card id="scan-fields" className="scroll-mt-4" data-testid="scan-fields">
            <h2 className="flex items-center gap-2 text-[17px] font-semibold"><span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-[13px] font-bold text-white">2</span> Infos extraites</h2>
            <p className="mt-1 text-[13.5px] text-ink-secondary sm:text-[12.5px]">Vérifie et corrige si besoin, puis recalcule.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <TextIn id="f-poste" label="Poste" value={fields.poste} onChange={(v) => set("poste", v)} />
              <TextIn id="f-entreprise" label="Entreprise / structure" value={fields.entreprise} onChange={(v) => set("entreprise", v)} />
              <TextIn id="f-lieu" label="Lieu" value={fields.lieu} onChange={(v) => set("lieu", v)} />
              <TextIn id="f-contrat" label="Contrat" value={fields.contrat} onChange={(v) => set("contrat", v)} />
              <Field id="f-date" label="Date limite">
                <input id="f-date" type="date" value={fields.dateLimite} onChange={(e) => set("dateLimite", e.target.value)} className="input mt-1 h-12 sm:h-[40px]" />
              </Field>
              <Field id="f-exp" label="Expérience demandée (ans)">
                <input id="f-exp" type="number" min={0} max={40} inputMode="numeric" value={fields.experienceAns ?? ""} onChange={(e) => set("experienceAns", e.target.value === "" ? null : Math.max(0, Math.min(40, Math.round(+e.target.value))))} className="input mt-1 h-12 sm:h-[40px]" />
              </Field>
              <div className="sm:col-span-2"><TextIn id="f-diplome" label="Diplôme / niveau" value={fields.diplome} onChange={(v) => set("diplome", v)} /></div>
            </div>
            <ChipEditor label="Compétences techniques" testid="f-hard" values={fields.hardSkills} onChange={(v) => set("hardSkills", v)} max={40} />
            <ChipEditor label="Savoir-être" testid="f-soft" values={fields.softSkills} onChange={(v) => set("softSkills", v)} max={30} />
            <ChipEditor label="Langues" testid="f-langues" values={fields.langues.map((l) => (l.niveau && l.niveau !== "Non précisé" ? `${l.nom} — ${l.niveau}` : l.nom))}
              onChange={(v) => set("langues", v.map((s) => { const [nom, niveau] = s.split(/\s+[—-]\s+/); return { nom: nom.trim(), niveau: (niveau ?? "Non précisé").trim() }; }))} max={10} placeholder="Ex. : Anglais — Courant" />
            <ChipEditor label="Pièces du dossier" testid="f-docs" values={fields.documents} onChange={(v) => set("documents", v)} max={30} />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <TextIn id="f-emails" label="E-mail de candidature" value={fields.emails.join(", ")} onChange={(v) => set("emails", v.split(/[,;\s]+/).filter(Boolean).slice(0, 5))} />
              <TextIn id="f-ref" label="Référence" value={fields.reference} onChange={(v) => set("reference", v)} />
              <div className="sm:col-span-2"><TextIn id="f-adresse" label="Adresse de dépôt / lien" value={fields.adresse || fields.lien} onChange={(v) => (/^https?:/.test(v) ? set("lien", v) : set("adresse", v))} /></div>
            </div>
            <Btn variant="ghost" className="mt-4 h-12 w-full sm:h-10" onClick={() => run(fields)} loading={busy} disabled={!cvId} data-testid="scan-recompute"><RefreshCw size={16} /> Recalculer la correspondance</Btn>
          </Card>

          {cmp ? (
            <div className="space-y-5" data-testid="scan-result">
              <Card>
                <div className="flex items-center gap-4">
                  <div className="relative h-[84px] w-[84px] shrink-0">
                    <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                      <circle cx="18" cy="18" r="15.5" fill="none" stroke="#EEEAF8" strokeWidth="3.5" />
                      <motion.circle cx="18" cy="18" r="15.5" fill="none" stroke={tone} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={97.4} initial={{ strokeDashoffset: 97.4 }} animate={{ strokeDashoffset: 97.4 * (1 - cmp.score / 100) }} transition={{ duration: 0.8 }} />
                    </svg>
                    <span className="absolute inset-0 grid place-items-center font-mono text-[22px] font-semibold" style={{ color: tone }} data-testid="scan-score">{cmp.score}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] text-ink-secondary">Correspondance avec ton CV</p>
                    <p className="text-[19px] font-semibold text-ink">{cmp.label}</p>
                    {fields.dateLimite && <p className="mt-0.5 text-[13.5px] font-medium text-warning-text sm:text-[12.5px]">Date limite : {fmtDay(fields.dateLimite)}</p>}
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  {cmp.diplome && <Row item={cmp.diplome} title="Diplôme" />}
                  {cmp.experience && <Row item={cmp.experience} title="Expérience" />}
                  <ItemsBlock title="Compétences techniques" items={cmp.hard} testid="cmp-hard" />
                  <ItemsBlock title="Savoir-être" items={cmp.soft} testid="cmp-soft" />
                  <ItemsBlock title="Langues" items={cmp.langues} testid="cmp-langues" />
                </div>
              </Card>

              <Card data-testid="scan-suggestions">
                <h2 className="flex items-center gap-2 text-[17px] font-semibold"><span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-[13px] font-bold text-white">3</span> Suggestions prêtes à l&apos;emploi</h2>

                <h3 className="mt-4 text-[14.5px] font-semibold text-ink">Présentation adaptée <span className="font-normal text-ink-secondary">— choisis-en une</span></h3>
                <div className="mt-2 space-y-2">
                  {cmp.suggestions.profil.map((p, i) => (
                    <div key={i} className={cn("rounded-xl border p-3 text-[14.5px] leading-relaxed sm:text-[13.5px]", profilIdx === i ? "border-primary bg-primary-muted/60" : "border-[#EEEBF3] bg-surface-2")}>
                      <p className="text-ink-body">{p}</p>
                      <div className="mt-2 flex gap-2">
                        <button type="button" onClick={() => setProfilIdx(profilIdx === i ? null : i)} aria-pressed={profilIdx === i} className={cn("focus-ring inline-flex min-h-[40px] items-center gap-1 rounded-lg px-3 text-[13.5px] font-semibold", profilIdx === i ? "bg-primary text-white" : "bg-white text-primary ring-1 ring-primary/30")} data-testid={`pick-profil-${i}`}>
                          {profilIdx === i ? <CheckCircle2 size={14} /> : <Plus size={14} />} {profilIdx === i ? "Choisie" : "Choisir"}
                        </button>
                        <button type="button" onClick={() => copy(p)} className="focus-ring inline-flex min-h-[40px] items-center gap-1 rounded-lg px-3 text-[13.5px] font-medium text-ink-secondary hover:text-primary"><Copy size={14} /> Copier</button>
                      </div>
                    </div>
                  ))}
                </div>

                {cmp.suggestions.competences.length > 0 && (
                  <>
                    <h3 className="mt-5 text-[14.5px] font-semibold text-ink">Compétences à ajouter <span className="font-normal text-ink-secondary">— seulement celles que tu maîtrises</span></h3>
                    <div className="mt-2 flex flex-wrap gap-2" data-testid="skills-to-add">
                      {cmp.suggestions.competences.map((s) => {
                        const on = pickedSkills.has(s);
                        return (
                          <button key={s} type="button" aria-pressed={on} onClick={() => setPickedSkills((p) => { const n = new Set(p); if (on) n.delete(s); else n.add(s); return n; })}
                            className={cn("focus-ring inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 text-[13.5px] font-medium", on ? "border-primary bg-primary text-white" : "border-[#F3D9BE] bg-warning-bg text-warning-text")}>
                            {on ? <CheckCircle2 size={13} /> : <Plus size={13} />} {s[0].toUpperCase() + s.slice(1)}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                <h3 className="mt-5 text-[14.5px] font-semibold text-ink">Puces d&apos;expérience à compléter</h3>
                <ul className="mt-2 space-y-2">
                  {cmp.suggestions.puces.map((p) => (
                    <li key={p} className="flex items-start gap-2 rounded-lg bg-surface-2 p-2.5 text-[14px] text-ink-body sm:text-[13px]">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" /><span className="flex-1">{p}</span>
                      <button type="button" aria-label="Copier" onClick={() => copy(p)} className="focus-ring grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink-secondary hover:text-primary"><Copy size={15} /></button>
                    </li>
                  ))}
                </ul>

                <h3 className="mt-5 text-[14.5px] font-semibold text-ink">Début de lettre de motivation</h3>
                <div className="mt-2 whitespace-pre-line rounded-xl border border-[#EEEBF3] bg-surface-2 p-3 text-[14px] leading-relaxed text-ink-body sm:text-[13px]" data-testid="letter-opening">{cmp.suggestions.lettreAccroche}</div>
                <button type="button" onClick={() => copy(cmp.suggestions.lettreAccroche)} className="focus-ring mt-1 inline-flex min-h-[40px] items-center gap-1 text-[13.5px] font-medium text-primary"><Copy size={14} /> Copier</button>
              </Card>

              <Card data-testid="scan-checklist">
                <h2 className="flex items-center gap-2 text-[17px] font-semibold"><ClipboardCheck size={19} className="text-primary" /> Pièces à préparer</h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {cmp.checklist.map((d) => <li key={d} className="flex items-center gap-2 rounded-lg border border-[#EEEBF3] px-3 py-2 text-[14px] text-ink sm:text-[13px]"><span className="h-4 w-4 shrink-0 rounded border-2 border-primary/50" />{d}</li>)}
                </ul>
                {(fields.emails.length > 0 || fields.adresse || fields.lien) && (
                  <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-ink-body sm:text-[13px]"><Mail size={15} className="text-primary" /> Postuler : {fields.emails.map((e) => <a key={e} href={`mailto:${e}`} className="font-semibold text-primary">{e}</a>)}{fields.adresse && <span>{fields.adresse}</span>}{fields.lien && <a href={fields.lien} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary break-all">{fields.lien}</a>}</p>
                )}
              </Card>
            </div>
          ) : (
            <Card><EmptyState icon={ScanLine} title="Choisis un CV pour la comparaison" text="Les infos extraites restent utilisables : tracker, lettre et checklist." /></Card>
          )}
        </motion.div>
      )}

      {fields && (
        <div className="mt-5 rounded-[14px] border border-[#EEEBF3] bg-white p-3 shadow-[0_2px_10px_rgba(15,18,56,0.04)] sm:p-4" data-testid="scan-actions">
          <p className="mb-2.5 text-[14px] font-semibold text-ink sm:text-[13px]">En un clic</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            <Action icon={UserRoundPlus} label="Ajouter au CV" onClick={addToCv} loading={act === "cv"} disabled={!cmp} testid="act-cv" />
            <Action icon={PenLine} label="Créer une lettre" onClick={createLetter} loading={act === "lettre"} testid="act-letter" />
            <Action icon={BriefcaseBusiness} label={appId ? "Dans le tracker" : "Ajouter au tracker"} onClick={addToTracker} loading={act === "tracker"} disabled={!!appId} testid="act-tracker" />
            <Action icon={ListPlus} label="Checklist" onClick={createChecklist} loading={act === "checklist"} disabled={!cmp} testid="act-checklist" />
          </div>
        </div>
      )}
    </main>
  );
}

function TextIn({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field id={id} label={label}>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} maxLength={240} className="input mt-1 h-12 sm:h-[40px]" placeholder="Non trouvé — à compléter" />
    </Field>
  );
}

function ChipEditor({ label, values, onChange, max, testid, placeholder }: { label: string; values: string[]; onChange: (v: string[]) => void; max: number; testid: string; placeholder?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v || values.some((x) => x.toLowerCase() === v.toLowerCase()) || values.length >= max) return setDraft("");
    onChange([...values, v.slice(0, 80)]);
    setDraft("");
  };
  return (
    <div className="mt-4" data-testid={testid}>
      <p className="text-[14px] font-semibold text-ink sm:text-[13px]">{label} <span className="font-normal text-ink-secondary">({values.length})</span></p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {values.map((v) => (
          <span key={v} className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E9E3FB] bg-[#F7F3FE] pl-2.5 pr-1 text-[13.5px] font-medium text-[#4C3FA8] sm:text-[12.5px]">
            {v}
            <button type="button" aria-label={`Retirer ${v}`} onClick={() => onChange(values.filter((x) => x !== v))} className="focus-ring grid h-7 w-7 place-items-center rounded-md hover:bg-white"><X size={13} /></button>
          </span>
        ))}
        {!values.length && <span className="text-[13px] text-ink-secondary">Aucun élément détecté.</span>}
      </div>
      <div className="mt-2 flex gap-2">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} placeholder={placeholder ?? "Ajouter…"} aria-label={`Ajouter : ${label}`} className="input h-11 min-w-0 flex-1 sm:h-9" />
        <button type="button" onClick={add} aria-label="Ajouter" className="focus-ring grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-primary-muted text-primary sm:h-9 sm:w-9"><Plus size={17} /></button>
      </div>
    </div>
  );
}

function Row({ item, title }: { item: Item; title: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg bg-surface-2 p-2.5">
      {item.ok ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 fill-[#2CB546] text-white" /> : <XCircle size={18} className="mt-0.5 shrink-0 fill-[#E78F3D] text-white" />}
      <div className="min-w-0 text-[14px] sm:text-[13px]">
        <p className="font-semibold text-ink">{title} : <span className="font-normal">{item.label}</span></p>
        {item.detail && <p className="text-ink-secondary">{item.detail}</p>}
      </div>
    </div>
  );
}

function ItemsBlock({ title, items, testid }: { title: string; items: Item[]; testid: string }) {
  if (!items.length) return null;
  const ok = items.filter((i) => i.ok);
  return (
    <div data-testid={testid}>
      <p className="text-[14px] font-semibold text-ink sm:text-[13px]">{title} <span className="font-normal text-ink-secondary">· {ok.length}/{items.length}</span></p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {items.map((i) => (
          <span key={i.label} data-ok={i.ok} title={i.detail} className={cn("inline-flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium sm:text-[12.5px]", i.ok ? "bg-success-bg text-success-text" : "bg-warning-bg text-warning-text")}>
            {i.ok ? <CheckCircle2 size={13} /> : <XCircle size={13} />} {i.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function Action({ icon: Icon, label, onClick, loading, disabled, testid }: { icon: typeof Camera; label: string; onClick: () => void; loading?: boolean; disabled?: boolean; testid: string }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled || loading} data-testid={testid}
      className="focus-ring flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-primary px-2 text-center text-[14px] font-semibold leading-tight text-white shadow-glow transition-colors hover:bg-primary-hover disabled:opacity-55 sm:min-h-[48px]">
      {loading ? <RefreshCw size={17} className="animate-spin" /> : <Icon size={18} />}
      <span>{label}</span>
    </button>
  );
}
