"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase, Check, ChevronLeft, ChevronRight, Crown, Download, Eye, Globe, GraduationCap, Languages,
  Camera, CheckCircle2, FileText, Loader2, Mail, MapPin, Phone, RefreshCw, Save, Star, Target, Trash2, UserRound, AlertCircle, type LucideIcon,
} from "lucide-react";
import { downloadFile } from "@/components/modules/ui";
import { LogoMark } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { CvPreview } from "./CvPreview";
import { ExperiencesEditor, FormationsEditor, LanguesEditor } from "./CvEntryEditors";
import { emptyCv, normalizeCvData, type CvData, type CvMode } from "./types";

type ScalarKey = "nom" | "prenom" | "email" | "telephone" | "competences" | "posteVise" | "ville" | "nationalite";
type Field = { key: ScalarKey; label: string; placeholder: string; icon: LucideIcon; type?: string; textarea?: boolean; localOnly?: boolean };
type StepKind = "fields" | "experiences" | "formations" | "langues";

const steps: { title: string; sub: string; icon: LucideIcon; heading: string; intro: string; section: string; kind: StepKind; fields: Field[] }[] = [
  {
    title: "Identité", sub: "Informations personnelles", icon: UserRound, kind: "fields",
    heading: "Identité", intro: "Commençons par vos informations personnelles", section: "Informations personnelles",
    fields: [
      { key: "nom", label: "Nom", placeholder: "Entrez votre nom", icon: UserRound },
      { key: "prenom", label: "Prénom", placeholder: "Entrez votre prénom", icon: UserRound },
      { key: "email", label: "Email", placeholder: "Entrez votre email professionnel", icon: Mail, type: "email" },
      { key: "telephone", label: "Téléphone", placeholder: "Entrez votre numéro de téléphone", icon: Phone, type: "tel" },
    ],
  },
  {
    title: "Formation", sub: "Votre parcours académique", icon: GraduationCap, kind: "formations",
    heading: "Formation", intro: "Vos diplômes, du CEP au Doctorat, et vos certifications", section: "Parcours académique",
    fields: [],
  },
  {
    title: "Expériences", sub: "Votre parcours professionnel", icon: Briefcase, kind: "experiences",
    heading: "Expériences", intro: "Emplois, stages, missions — réordonnez-les à votre guise", section: "Expérience professionnelle",
    fields: [],
  },
  {
    title: "Compétences", sub: "Vos compétences clés", icon: Star, kind: "fields",
    heading: "Compétences", intro: "Les mots-clés que les recruteurs (et les ATS) recherchent", section: "Compétences clés",
    fields: [{ key: "competences", label: "Compétences (séparées par des virgules)", placeholder: "Ex. : Excel, Sage, Fiscalité, Gestion de projet", icon: Star, textarea: true }],
  },
  {
    title: "Langues", sub: "Langues parlées et écrites", icon: Languages, kind: "langues",
    heading: "Langues", intro: "Langues internationales et nationales — un vrai atout", section: "Langues",
    fields: [],
  },
  {
    title: "Poste visé", sub: "Le poste que vous visez", icon: Target, kind: "fields",
    heading: "Poste visé", intro: "Pour orienter votre CV vers la bonne offre", section: "Objectif et informations",
    fields: [
      { key: "posteVise", label: "Poste visé", placeholder: "Ex. : Analyste financier", icon: Target },
      { key: "ville", label: "Ville, Pays", placeholder: "Ex. : Abidjan, Côte d'Ivoire", icon: MapPin },
      { key: "nationalite", label: "Nationalité", placeholder: "Ex. : Ivoirienne", icon: Globe, localOnly: true },
    ],
  },
];

export type WizardInitial = { id: string; mode: CvMode; data: CvData } | null;

const MAX_PHOTO = 2 * 1024 * 1024;

export function CvWizard({ initial = null }: { initial?: WizardInitial }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<CvMode>(initial?.mode ?? "local");
  const [data, setData] = useState<CvData>(() => ({ ...emptyCv, ...normalizeCvData(initial?.data ?? {}), photo: initial?.data?.photo ?? "" }));
  const [errors, setErrors] = useState<Partial<Record<keyof CvData, string>>>({});
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const current = steps[step];

  const notify = (kind: "ok" | "err", msg: string) => {
    setToast({ kind, msg });
    window.setTimeout(() => setToast(null), 3500);
  };

  // Les enregistrements sont sérialisés : un autosave encore en vol ne doit pas
  // provoquer un second POST (doublon de CV) quand la latence réseau est élevée.
  const idRef = useRef<string | null>(initial?.id ?? null);
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());

  /** Enregistre (création ou mise à jour) — renvoie l'id ou null. */
  const save = (quiet = false): Promise<string | null> => {
    const payload = JSON.stringify({ mode, data });
    const run = queueRef.current.then(() => doSave(payload, quiet));
    queueRef.current = run.catch(() => undefined);
    return run;
  };

  const doSave = async (payload: string, quiet: boolean): Promise<string | null> => {
    setSaving(true);
    const known = idRef.current;
    try {
      const res = await fetch(known ? `/api/cvs/${known}` : "/api/cvs", {
        method: known ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.push("/connexion");
        return null;
      }
      if (!res.ok) {
        notify("err", json.error ?? "Enregistrement impossible.");
        return null;
      }
      const id = known ?? json.cv?.id ?? null;
      if (!known && id) {
        idRef.current = id;
        window.history.replaceState(null, "", `/dashboard/cv?id=${id}`);
      }
      if (!quiet) notify("ok", "CV enregistré.");
      return id;
    } catch {
      notify("err", "Connexion impossible. Vérifie ton réseau.");
      return null;
    } finally {
      setSaving(false);
    }
  };

  const [exportingDocx, setExportingDocx] = useState(false);
  const exportDocx = async () => {
    setExportingDocx(true);
    try {
      await save(true);
      const err = await downloadFile("/api/docx", "CV.docx", { mode, data });
      notify(err ? "err" : "ok", err ?? "Document Word téléchargé.");
    } finally {
      setExportingDocx(false);
    }
  };

  const exportPdf = async () => {
    setExporting(true);
    try {
      await save(true);
      const res = await fetch("/api/pdf", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode, data }) });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        return notify("err", j.error ?? "Export PDF impossible.");
      }
      const blob = await res.blob();
      const name = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? "CV.pdf";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      notify("ok", "PDF téléchargé.");
    } finally {
      setExporting(false);
    }
  };

  const onPhoto = (file: File | undefined) => {
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) return setErrors((e) => ({ ...e, photo: "Format non accepté : JPG ou PNG uniquement." }));
    if (file.size > MAX_PHOTO) return setErrors((e) => ({ ...e, photo: "Photo trop lourde : 2 Mo maximum." }));
    const reader = new FileReader();
    reader.onload = () => {
      update("photo", String(reader.result));
    };
    reader.onerror = () => setErrors((e) => ({ ...e, photo: "Lecture de la photo impossible." }));
    reader.readAsDataURL(file);
  };

  const update = <K extends keyof CvData>(k: K, v: CvData[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const next = () => {
    // Validation inline minimale (étape Identité)
    if (step === 0) {
      const e: typeof errors = {};
      if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) e.email = "Adresse e-mail invalide.";
      if (Object.keys(e).length) return setErrors(e);
    }
    setStep((s) => Math.min(steps.length - 1, s + 1));
    void save(true);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-white text-ink">
      {/* Barre supérieure */}
      <header className="flex h-[62px] shrink-0 items-center justify-between border-b border-[#ECE9F2] px-4 sm:px-6">
        <Link href="/dashboard" className="focus-ring flex items-center gap-2 rounded-lg" aria-label="Retour au dashboard">
          <LogoMark className="h-9 w-9" />
          <span className="text-[26px] font-bold tracking-[-0.02em] text-primary">CVafri</span>
        </Link>
        <div className="flex items-center gap-3">
          <button onClick={() => save()} disabled={saving} data-testid="save-cv" className="focus-ring inline-flex h-[46px] items-center gap-2.5 rounded-lg border border-primary/60 px-4 text-[15px] font-medium text-primary-deep hover:bg-primary-muted disabled:opacity-60">
            {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} <span className="hidden sm:inline">Enregistrer</span>
          </button>
          <a href="#apercu" className="focus-ring inline-flex h-[46px] items-center gap-2.5 rounded-lg border border-primary/60 px-4 text-[15px] font-medium text-primary-deep hover:bg-primary-muted xl:hidden">
            <Eye size={20} /> Aperçu
          </a>
          <button className="focus-ring hidden h-[46px] items-center gap-2.5 rounded-lg border border-primary/60 px-4 text-[15px] font-medium text-primary-deep hover:bg-primary-muted xl:inline-flex">
            <Eye size={20} /> Aperçu
          </button>
          <button onClick={exportDocx} disabled={exportingDocx} data-testid="export-docx" title="Télécharger en Word (.docx)" className="focus-ring inline-flex h-[46px] items-center gap-2 rounded-lg border border-primary/60 bg-white px-3.5 text-[15px] font-medium text-primary-deep hover:bg-primary-muted disabled:opacity-70">
            {exportingDocx ? <Loader2 size={19} className="animate-spin" /> : <FileText size={19} />} <span className="hidden sm:inline">Word</span>
          </button>
          <button onClick={exportPdf} disabled={exporting} data-testid="export-pdf" className="focus-ring inline-flex h-[46px] items-center gap-2.5 rounded-lg bg-primary px-4 text-[15px] font-medium text-white shadow-glow hover:bg-primary-hover disabled:opacity-70 sm:px-5">
            {exporting ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />} <span className="hidden sm:inline">Exporter PDF</span><span className="sm:hidden">PDF</span>
          </button>
        </div>
      </header>

      <div className="grid flex-1 lg:grid-cols-[272px_1fr] xl:grid-cols-[272px_minmax(0,528px)_1fr]">
        {/* Stepper */}
        <aside className="border-b border-[#ECE9F2] bg-[#FCFBFF] px-4 py-5 lg:border-b-0 lg:border-r">
          <p className="text-[13px] font-bold uppercase tracking-wide text-primary-deep">Étapes du CV</p>
          <div className="mt-3 h-[6px] rounded-full bg-[#E4DEFA]">
            <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${((step + 1) / steps.length) * 100}%` }} transition={{ duration: 0.5 }} />
          </div>
          <ol className="mt-5 hidden lg:block">
            {steps.map((s, i) => {
              const done = i < step;
              const active = i === step;
              return (
                <li key={s.title} className="relative pb-[26px] last:pb-0">
                  {i < steps.length - 1 && (
                    <span className={cn("absolute left-[22px] top-[44px] h-[calc(100%-44px)] w-[2px]", i < step ? "bg-primary" : "bg-[#E6E3EE]")} />
                  )}
                  <button onClick={() => setStep(i)} className="focus-ring flex w-full items-center gap-2.5 rounded-xl text-left">
                    <span className="relative">
                      <span
                        className={cn(
                          "grid h-11 w-11 place-items-center rounded-full transition-all",
                          done && "bg-primary text-white",
                          active && "bg-white text-primary-deep ring-2 ring-primary ring-offset-[3px]",
                          !done && !active && "border border-[#E6E3EE] bg-white text-ink"
                        )}
                      >
                        <s.icon size={20} strokeWidth={done ? 2 : 1.6} className={done ? "fill-white" : ""} />
                      </span>
                    </span>
                    {done && <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary"><Check size={12} strokeWidth={3} className="text-white" /></span>}
                    {active && <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-bold text-white">{i + 1}</span>}
                    <span className="leading-tight">
                      <span className={cn("block text-[15px] font-semibold", active ? "text-primary" : "text-ink")}>{s.title}</span>
                      <span className="mt-1 block whitespace-nowrap text-[11.5px] text-ink-body/80">{s.sub}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="mt-8 hidden rounded-xl border border-[#ECE9F2] bg-white p-4 lg:block">
            <p className="flex gap-2.5 text-[14px] font-semibold leading-snug"><Crown size={24} className="shrink-0 fill-primary-deep text-primary-deep" /> Vous construisez un CV professionnel</p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-ink-body/80">Continuez pour créer un CV percutant et adapté.</p>
          </div>
        </aside>

        {/* Formulaire */}
        <main className="px-4 py-5 sm:px-6">
          <h1 className="text-[30px] font-bold tracking-[-0.02em]">{current.heading}</h1>
          <p className="mt-1 text-[14.5px] text-ink-body/80">{current.intro}</p>
          <div className="mt-4 rounded-xl border border-[#E8E5EF] bg-white p-5 shadow-[0_2px_10px_rgba(15,18,56,0.03)]">
            {/* Animation d'entrée uniquement : une sortie animée bloquait le changement d'étape avec les listes animées. */}
            <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22 }}>
                <p className="text-[13px] font-bold uppercase tracking-wide text-primary-deep">{current.section}</p>
                <div className="mt-3 space-y-3">
                  {current.kind === "experiences" && <ExperiencesEditor value={data.experiences} onChange={(v) => update("experiences", v)} />}
                  {current.kind === "formations" && <FormationsEditor value={data.formations} onChange={(v) => update("formations", v)} />}
                  {current.kind === "langues" && <LanguesEditor value={data.langues} onChange={(v) => update("langues", v)} />}
                  {current.fields.filter((f) => !(f.localOnly && mode === "intl")).map((f) => (
                    <div key={f.key} className="flex gap-4">
                      <f.icon size={24} strokeWidth={1.4} className="mt-[22px] shrink-0 text-primary-deep" />
                      <div className="flex-1">
                        <label htmlFor={f.key} className="text-[13px] font-semibold">{f.label}</label>
                        {f.textarea ? (
                          <textarea id={f.key} rows={3} value={data[f.key]} onChange={(e) => update(f.key, e.target.value)} placeholder={f.placeholder} className="input mt-1 h-auto py-2.5" />
                        ) : (
                          <input
                            id={f.key}
                            type={f.type ?? "text"}
                            value={data[f.key]}
                            onChange={(e) => update(f.key, e.target.value)}
                            placeholder={f.placeholder}
                            aria-invalid={!!errors[f.key]}
                            aria-describedby={errors[f.key] ? `${f.key}-err` : undefined}
                            className={cn("input mt-1 h-[38px]", errors[f.key] && "border-danger focus:border-danger focus:ring-danger/15")}
                          />
                        )}
                        {errors[f.key] && <p id={`${f.key}-err`} className="mt-1 text-xs font-medium text-danger">{errors[f.key]}</p>}
                      </div>
                    </div>
                  ))}
                  {step === 0 && mode === "local" && (
                    <div className="flex gap-4">
                      <Camera size={24} strokeWidth={1.4} className="mt-[22px] shrink-0 text-primary-deep" />
                      <div className="flex-1">
                        <p className="text-[13px] font-semibold">Photo <span className="font-normal text-ink-secondary">(mode Local — JPG/PNG, 2 Mo max)</span></p>
                        <div className="mt-1 flex items-center gap-3">
                          {data.photo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={data.photo} alt="Photo du CV" className="h-[38px] w-[38px] rounded-full object-cover ring-2 ring-primary-muted" />
                          ) : null}
                          <label className="focus-within:ring-4 focus-within:ring-primary/15 inline-flex h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[#DCD8E6] px-3.5 text-sm font-medium text-primary-deep hover:bg-primary-muted">
                            <Camera size={16} /> {data.photo ? "Changer la photo" : "Ajouter une photo"}
                            <input ref={fileRef} id="photo" type="file" accept="image/jpeg,image/png" className="sr-only" onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ""; }} />
                          </label>
                          {data.photo && (
                            <button type="button" onClick={() => update("photo", "")} aria-label="Retirer la photo" className="focus-ring grid h-[38px] w-[38px] place-items-center rounded-lg border border-[#DCD8E6] text-ink-secondary hover:text-danger"><Trash2 size={16} /></button>
                          )}
                        </div>
                        {errors.photo && <p className="mt-1 text-xs font-medium text-danger">{errors.photo}</p>}
                      </div>
                    </div>
                  )}
                </div>
            </motion.div>

            {/* Mode de CV */}
            <p className="mt-5 text-[13px] font-bold uppercase tracking-wide text-primary-deep">Mode de CV</p>
            <div role="radiogroup" aria-label="Mode de CV" className="mt-2 grid grid-cols-2 overflow-hidden rounded-lg border border-[#E2DEEA]">
              {([
                { id: "local", label: "Mode Local Afrique", icon: MapPin },
                { id: "intl", label: "International ATS", icon: Globe },
              ] as const).map((m) => (
                <button
                  key={m.id}
                  role="radio"
                  aria-checked={mode === m.id}
                  onClick={() => setMode(m.id)}
                  className={cn("focus-ring flex h-10 items-center justify-center gap-2.5 text-[14px] font-medium transition-colors", mode === m.id ? "bg-primary text-white" : "bg-white text-ink hover:bg-surface")}
                >
                  <m.icon size={18} className={mode === m.id && m.id === "local" ? "fill-white text-primary" : ""} /> {m.label}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-4 text-[12px]">
              <div className="flex gap-2.5">
                <MapPin size={18} className="shrink-0 fill-primary-deep text-white" />
                <div><p className="text-[13px] font-semibold">Mode Local Afrique</p><p className="mt-0.5 leading-relaxed text-ink-body/80">CV adapté au marché africain avec photo et format local.</p></div>
              </div>
              <div className="flex gap-2.5 border-l border-[#E8E5EF] pl-4">
                <Globe size={18} className="shrink-0 text-ink" />
                <div><p className="text-[13px] font-semibold">International ATS</p><p className="mt-0.5 leading-relaxed text-ink-body/80">CV optimisé pour les systèmes ATS internationaux sans photo</p></div>
              </div>
            </div>

            {/* Navigation */}
            <div className="mt-5 flex items-center justify-between">
              <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="focus-ring inline-flex h-[40px] items-center gap-2 rounded-lg border border-[#DCD8E6] px-4 text-[15px] font-medium hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50">
                <ChevronLeft size={18} /> Précédent
              </button>
              <span className="text-[13px] text-ink-body/80">Étape {step + 1} sur {steps.length}</span>
              <button onClick={next} disabled={step === steps.length - 1} className="focus-ring inline-flex h-[40px] items-center gap-2 rounded-lg bg-primary px-5 text-[15px] font-medium text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50">
                {step === steps.length - 1 ? "Terminé" : "Continuer"} <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </main>

        {/* Aperçu */}
        <section id="apercu" aria-label="Aperçu en direct" className="border-t border-[#ECE9F2] bg-white px-4 py-5 sm:px-5 lg:col-span-2 xl:col-span-1 xl:border-l xl:border-t-0">
          <div className="flex items-center gap-3">
            <h2 className="text-[16px] font-semibold">Aperçu en direct</h2>
            <RefreshCw size={17} className="text-primary-deep" />
            <span className="rounded-md border border-[#E8E5EF] px-2 py-1 text-[11px] font-medium">{mode === "local" ? "Mode Local Afrique" : "International ATS"}</span>
          </div>
          <div className="mx-auto mt-3 max-w-[430px]">
            <CvPreview data={data} mode={mode} />
          </div>
        </section>
      </div>
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className={cn("fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium shadow-card", toast.kind === "ok" ? "bg-dark text-white" : "bg-danger text-white")}
          >
            {toast.kind === "ok" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />} {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
