"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase, Check, ChevronLeft, ChevronRight, Crown, Download, Eye, Globe, GraduationCap, Languages,
  Camera, CheckCircle2, FileText, Gauge, LayoutDashboard, Loader2, Pencil, PartyPopper, Mail, MapPin, Phone, RefreshCw, Save, Star, Target, Trash2, UserRound, AlertCircle, type LucideIcon,
} from "lucide-react";
import { downloadFile } from "@/components/modules/ui";
import { LogoMark } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { ColorPicker } from "./ColorPicker";
import { ScaledA4 } from "./ScaledA4";
import { Sheet } from "@/components/ui/Sheet";
import { CvPreview } from "./CvPreview";
import { DesignPanel, InteretsField, ProfilField, TemplatePicker } from "./CvDesign";
import { defaultTemplateFor, isFreeTemplate } from "@/lib/cv-templates";
import { usePlan } from "@/components/pricing/PlanContext";
import { ExperiencesEditor, FieldError, FormationsEditor, LanguesEditor, ReqMark } from "./CvEntryEditors";
import { firstInvalidStep, validateStep, type CvErrors } from "./validate";
import { OFFER_KEY } from "@/lib/templates/sample-offer";
import { emptyCv, normalizeCvData, type CvData, type CvMode } from "./types";

type ScalarKey = "nom" | "prenom" | "email" | "telephone" | "competences" | "posteVise" | "ville" | "nationalite";
type Field = { key: ScalarKey; label: string; placeholder: string; icon: LucideIcon; type?: string; textarea?: boolean; localOnly?: boolean; required?: boolean };
type StepKind = "fields" | "experiences" | "formations" | "langues";

const steps: { title: string; sub: string; icon: LucideIcon; heading: string; intro: string; section: string; kind: StepKind; fields: Field[] }[] = [
  {
    title: "Identité", sub: "Informations personnelles", icon: UserRound, kind: "fields",
    heading: "Identité", intro: "Commençons par vos informations personnelles", section: "Informations personnelles",
    fields: [
      { key: "nom", label: "Nom", placeholder: "Entrez votre nom", icon: UserRound, required: true },
      { key: "prenom", label: "Prénom", placeholder: "Entrez votre prénom", icon: UserRound, required: true },
      { key: "email", label: "Email", placeholder: "Entrez votre email professionnel", icon: Mail, type: "email", required: true },
      { key: "telephone", label: "Téléphone", placeholder: "Ex. : +226 70 12 34 56", icon: Phone, type: "tel", required: true },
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
    fields: [{ key: "competences", label: "Compétences (séparées par des virgules)", placeholder: "Ex. : Excel, Sage, Fiscalité, Gestion de projet", icon: Star, textarea: true, required: true }],
  },
  {
    title: "Langues", sub: "Langues et centres d'intérêt", icon: Languages, kind: "langues",
    heading: "Langues & intérêts", intro: "Langues internationales et nationales, puis ce qui vous passionne", section: "Langues",
    fields: [],
  },
  {
    title: "Profil", sub: "Poste visé et présentation", icon: Target, kind: "fields",
    heading: "Profil", intro: "Le poste visé et une courte présentation : les premières lignes lues par le recruteur", section: "Poste visé et présentation",
    fields: [
      { key: "posteVise", label: "Intitulé du poste visé", placeholder: "Ex. : Analyste financier", icon: Target, required: true },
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
  const { paid } = usePlan();
  const [mode, setMode] = useState<CvMode>(initial?.mode ?? "local");
  const [data, setData] = useState<CvData>(() => ({ ...emptyCv, ...normalizeCvData(initial?.data ?? {}), photo: initial?.data?.photo ?? "" }));
  const [errors, setErrors] = useState<CvErrors>({});
  /** Étapes dont les erreurs sont affichées (après un « Continuer » refusé) : revalidées en direct. */
  const [shown, setShown] = useState<Set<number>>(new Set());
  const [blockMsg, setBlockMsg] = useState("");
  const [focusTick, setFocusTick] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const [done, setDone] = useState(false);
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
  const save = (quiet = false, final = false): Promise<string | null> => {
    const payload = JSON.stringify(final ? { mode, data, final: true } : { mode, data });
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
      if (res.status === 422 && Array.isArray(json.fields) && json.fields.length) {
        // Validation serveur (Zod) : on affiche les champs manquants de la première étape concernée.
        const s = Math.min(...json.fields.map((f: { step: number }) => f.step));
        const errs: CvErrors = {};
        for (const f of json.fields as { step: number; field: string; message: string }[]) if (f.step === s) errs[f.field] = f.message.replace(/^[^:]+ : /, "");
        showErrors(s, errs);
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
  const [sheet, setSheet] = useState(false);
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

  // Couleur : aperçu instantané, enregistrement différé si le CV existe déjà.
  const colorRef = useRef(data.couleur);
  const setColor = (hex: string) => update("couleur", hex);
  useEffect(() => {
    if (colorRef.current === data.couleur) return;
    colorRef.current = data.couleur;
    if (!idRef.current) return;
    const t = window.setTimeout(() => { void save(true); }, 700);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.couleur]);

  const update = <K extends keyof CvData>(k: K, v: CvData[K]) => {
    setData((d) => {
      const n = { ...d, [k]: v };
      // Ajouter une expérience annule « Pas encore d'expérience ».
      if (k === "experiences" && (v as CvData["experiences"]).length) n.sansExperience = false;
      return n;
    });
    if (k === "photo" && errors.photo) setErrors((e) => ({ ...e, photo: "" }));
  };

  /** Changement de mode : si le modèle est encore celui par défaut de l'ancien mode, on prend celui du nouveau (International → Minimal ATS). */
  const changeMode = (m: CvMode) => {
    if (m === mode) return;
    if (data.template === defaultTemplateFor(mode) && (paid || isFreeTemplate(defaultTemplateFor(m)))) update("template", defaultTemplateFor(m));
    setMode(m);
  };

  // Revalidation en direct de l'étape affichée dès que ses erreurs ont été montrées une fois.
  useEffect(() => {
    if (!shown.has(step)) return;
    const errs = validateStep(step, data);
    setErrors((prev) => ({ ...errs, ...(prev.photo ? { photo: prev.photo } : {}) }));
    if (!Object.keys(errs).length) setBlockMsg("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, step, shown]);

  // Après un blocage : défilement + focus sur la première erreur.
  useEffect(() => {
    if (!focusTick) return;
    const t = window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>("#wizard-form [aria-invalid='true'], #wizard-form [data-list-error]");
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
    }, 280);
    return () => window.clearTimeout(t);
  }, [focusTick]);

  function showErrors(s: number, errs: CvErrors) {
    setStep(s);
    setDone(false);
    setShown((prev) => new Set(prev).add(s));
    setErrors(errs);
    setBlockMsg("Complète les champs obligatoires pour continuer.");
    setFocusTick((n) => n + 1);
  }

  const next = () => {
    const errs = validateStep(step, data);
    if (Object.keys(errs).length) return showErrors(step, errs);
    setErrors({});
    setBlockMsg("");
    setStep((s) => Math.min(steps.length - 1, s + 1));
    void save(true);
  };

  /** Navigation par le stepper : retour libre, avance seulement si les étapes précédentes sont valides. */
  const goTo = (i: number) => {
    if (i <= step) {
      setBlockMsg("");
      setErrors({});
      return setStep(i);
    }
    const bad = firstInvalidStep(data, i);
    if (bad) return showErrors(bad.step, bad.errors);
    setErrors({});
    setBlockMsg("");
    setStep(i);
    void save(true);
  };

  /** « Terminé » : validation complète, enregistrement final validé côté serveur, écran de fin. */
  const finish = async () => {
    const bad = firstInvalidStep(data);
    if (bad) return showErrors(bad.step, bad.errors);
    setFinishing(true);
    try {
      const id = await save(true, true);
      if (!id) return;
      setBlockMsg("");
      setDone(true);
      notify("ok", "CV terminé et enregistré !");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setFinishing(false);
    }
  };

  const goScores = () => {
    if (idRef.current) sessionStorage.setItem(OFFER_KEY, JSON.stringify({ cvId: idRef.current, title: "", text: "" }));
    router.push("/dashboard/scores?nouvelle=1");
  };

  const firstBad = firstInvalidStep(data)?.step ?? steps.length;
  const isLast = step === steps.length - 1;

  return (
    <div className="flex min-h-[100dvh] flex-col bg-white text-ink">
      {/* Barre supérieure */}
      <header className="sticky top-0 z-30 flex h-[60px] shrink-0 items-center justify-between gap-2 border-b border-[#ECE9F2] bg-white/95 px-3 backdrop-blur sm:h-[62px] sm:px-6 lg:static">
        <Link href="/dashboard" className="focus-ring flex min-h-[44px] min-w-[44px] items-center gap-2 rounded-lg" aria-label="Retour au dashboard">
          <LogoMark className="h-9 w-9" />
          <span className="hidden text-[26px] font-bold tracking-[-0.02em] text-primary min-[400px]:inline">CVafri</span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <button onClick={() => save()} disabled={saving} data-testid="save-cv" aria-label="Enregistrer" className="focus-ring inline-flex h-11 min-w-[44px] items-center justify-center gap-2.5 rounded-lg border border-primary/60 px-3 text-[15px] font-medium text-primary-deep hover:bg-primary-muted disabled:opacity-60 sm:h-[46px] sm:px-4">
            {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} <span className="hidden sm:inline">Enregistrer</span>
          </button>
          <a href="#apercu" className="focus-ring hidden h-[46px] items-center gap-2.5 rounded-lg border border-primary/60 px-4 text-[15px] font-medium text-primary-deep hover:bg-primary-muted lg:inline-flex xl:hidden">
            <Eye size={20} /> Aperçu
          </a>
          <button className="focus-ring hidden h-[46px] items-center gap-2.5 rounded-lg border border-primary/60 px-4 text-[15px] font-medium text-primary-deep hover:bg-primary-muted xl:inline-flex">
            <Eye size={20} /> Aperçu
          </button>
          <button onClick={exportDocx} disabled={exportingDocx} data-testid="export-docx" title="Télécharger en Word (.docx)" aria-label="Télécharger en Word" className="focus-ring inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-lg border border-primary/60 bg-white px-3 sm:h-[46px] sm:px-3.5 text-[15px] font-medium text-primary-deep hover:bg-primary-muted disabled:opacity-70">
            {exportingDocx ? <Loader2 size={19} className="animate-spin" /> : <FileText size={19} />} <span className="hidden sm:inline">Word</span>
          </button>
          <button onClick={exportPdf} disabled={exporting} data-testid="export-pdf" className="focus-ring inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-4 sm:h-[46px] sm:gap-2.5 text-[15px] font-medium text-white shadow-glow hover:bg-primary-hover disabled:opacity-70 sm:px-5">
            {exporting ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />} <span className="hidden sm:inline">Exporter PDF</span><span className="sm:hidden">PDF</span>
          </button>
        </div>
      </header>

      <div className="grid flex-1 lg:grid-cols-[272px_1fr] xl:grid-cols-[272px_minmax(0,528px)_1fr]">
        {/* Stepper */}
        <aside className="border-b border-[#ECE9F2] bg-[#FCFBFF] px-4 py-3 lg:border-b-0 lg:border-r lg:py-5">
          <p className="hidden text-[13px] font-bold uppercase tracking-wide text-primary-deep lg:block">Étapes du CV</p>
          <p data-testid="mobile-step" className="flex items-baseline justify-between gap-3 lg:hidden">
            <span className="text-[13px] font-bold uppercase tracking-wide text-primary-deep">Étape {step + 1}/{steps.length}</span>
            <span className="truncate text-[15px] font-semibold text-ink">{current.title}</span>
          </p>
          <div className="mt-2.5 h-[6px] rounded-full bg-[#E4DEFA] lg:mt-3">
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
                  <button onClick={() => goTo(i)} aria-disabled={i > step && i > firstBad ? true : undefined} title={i > step && i > firstBad ? "Complète d'abord les étapes précédentes" : undefined} data-testid={`stepper-${i}`} className={cn("focus-ring flex w-full items-center gap-2.5 rounded-xl text-left", i > step && i > firstBad && "cursor-not-allowed opacity-55")}>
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
        <main id="wizard-form" className="min-w-0 px-4 pb-32 pt-4 sm:px-6 sm:py-5 sm:pb-32 lg:pb-5">
          {done ? (
            <CompletionPanel
              name={[data.prenom, data.nom].filter(Boolean).join(" ")}
              onPdf={exportPdf} onDocx={exportDocx} onScores={goScores} onEdit={() => setDone(false)}
              color={data.couleur} onColor={setColor}
              exporting={exporting} exportingDocx={exportingDocx}
            />
          ) : (
          <>
          <h1 className="text-[clamp(24px,7vw,30px)] font-bold leading-tight tracking-[-0.02em]">{current.heading}</h1>
          <p className="mt-1 text-[15px] text-ink-body/80">{current.intro}</p>
          <div className="-mx-4 mt-4 border-y border-[#E8E5EF] bg-white px-4 py-5 sm:mx-0 sm:rounded-xl sm:border sm:p-5 sm:shadow-[0_2px_10px_rgba(15,18,56,0.03)]">
            {/* Animation d'entrée uniquement : une sortie animée bloquait le changement d'étape avec les listes animées. */}
            <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22 }}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[13px] font-bold uppercase tracking-wide text-primary-deep">{current.section}</p>
                  <p className="shrink-0 text-[12.5px] text-ink-secondary" data-testid="required-legend"><span aria-hidden="true" className="font-bold text-danger">*</span> Champs obligatoires</p>
                </div>
                <div className="mt-3 space-y-3">
                  {step === 0 && <div className="-mx-1 mb-2 rounded-xl border border-[#ECE9F2] bg-surface/60 p-2.5 sm:mx-0"><TemplatePicker value={data.template} onChange={(t) => update("template", t)} mode={mode} couleur={data.couleur} /></div>}
                  {current.kind === "experiences" && <ExperiencesEditor value={data.experiences} onChange={(v) => update("experiences", v)} errors={errors} sansExperience={data.sansExperience} onSansExperience={(v) => update("sansExperience", v)} />}
                  {current.kind === "formations" && <FormationsEditor value={data.formations} onChange={(v) => update("formations", v)} errors={errors} />}
                  {current.kind === "langues" && <LanguesEditor value={data.langues} onChange={(v) => update("langues", v)} errors={errors} />}
                  {current.kind === "langues" && <div className="border-t border-[#ECE9F2] pt-4"><InteretsField value={data.interets} onChange={(v) => update("interets", v)} /></div>}
                  {current.fields.filter((f) => !(f.localOnly && mode === "intl")).map((f) => (
                    <div key={f.key} className="flex gap-4">
                      <f.icon size={24} strokeWidth={1.4} className="mt-[22px] hidden shrink-0 text-primary-deep sm:block" />
                      <div className="min-w-0 flex-1">
                        <label htmlFor={f.key} className="text-[14px] font-semibold sm:text-[13px]">{f.label}{f.required && <ReqMark />}</label>
                        {f.textarea ? (
                          <textarea
                            id={f.key} rows={3} value={data[f.key]} onChange={(e) => update(f.key, e.target.value)} placeholder={f.placeholder}
                            aria-required={f.required || undefined}
                            aria-invalid={!!errors[f.key] || undefined}
                            aria-describedby={errors[f.key] ? `${f.key}-err` : undefined}
                            className={cn("input mt-1 h-auto py-2.5", errors[f.key] && "border-danger focus:border-danger focus:ring-danger/15")}
                          />
                        ) : (
                          <input
                            id={f.key}
                            type={f.type ?? "text"}
                            value={data[f.key]}
                            onChange={(e) => update(f.key, e.target.value)}
                            placeholder={f.placeholder}
                            aria-required={f.required || undefined}
                            aria-invalid={!!errors[f.key] || undefined}
                            aria-describedby={errors[f.key] ? `${f.key}-err` : undefined}
                            className={cn("input mt-1 h-12 sm:h-[38px]", errors[f.key] && "border-danger focus:border-danger focus:ring-danger/15")}
                          />
                        )}
                        <FieldError id={f.key} msg={errors[f.key]} />
                        {f.key === "competences" && !errors.competences && <p className="mt-1 text-[11.5px] text-ink-secondary">3 compétences minimum, séparées par des virgules.</p>}
                      </div>
                    </div>
                  ))}
                  {step === 5 && <ProfilField value={data.profil} onChange={(v) => update("profil", v)} />}
                  {step === 0 && mode === "local" && (
                    <div className="flex gap-4">
                      <Camera size={24} strokeWidth={1.4} className="mt-[22px] hidden shrink-0 text-primary-deep sm:block" />
                      <div className="flex-1">
                        <p className="text-[13px] font-semibold">Photo <span className="font-normal text-ink-secondary">(mode Local — JPG/PNG, 2 Mo max)</span></p>
                        <div className="mt-1 flex items-center gap-3">
                          {data.photo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={data.photo} alt="Photo du CV" className="h-[38px] w-[38px] rounded-full object-cover ring-2 ring-primary-muted" />
                          ) : null}
                          <label className="focus-within:ring-4 focus-within:ring-primary/15 inline-flex h-12 cursor-pointer items-center gap-2 rounded-lg sm:h-[38px] border border-[#DCD8E6] px-3.5 text-sm font-medium text-primary-deep hover:bg-primary-muted">
                            <Camera size={16} /> {data.photo ? "Changer la photo" : "Ajouter une photo"}
                            <input ref={fileRef} id="photo" type="file" accept="image/jpeg,image/png" className="sr-only" onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ""; }} />
                          </label>
                          {data.photo && (
                            <button type="button" onClick={() => update("photo", "")} aria-label="Retirer la photo" className="focus-ring grid h-12 w-12 sm:h-[38px] sm:w-[38px] place-items-center rounded-lg border border-[#DCD8E6] text-ink-secondary hover:text-danger"><Trash2 size={16} /></button>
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
                  onClick={() => changeMode(m.id)}
                  className={cn("focus-ring flex h-12 items-center justify-center gap-2 px-2 text-[14px] font-medium leading-tight transition-colors sm:h-10 sm:gap-2.5", mode === m.id ? "bg-primary text-white" : "bg-white text-ink hover:bg-surface")}
                >
                  <m.icon size={18} className={mode === m.id && m.id === "local" ? "fill-white text-primary" : ""} /> {m.label}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-[13px] sm:gap-4 sm:text-[12px]">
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
            {blockMsg && (
              <p role="alert" data-testid="step-blocked" className="mt-5 flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2.5 text-[13px] font-semibold text-danger">
                <AlertCircle size={17} className="shrink-0" /> {blockMsg}
              </p>
            )}
            <div data-testid="wizard-actions" className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-[#ECE9F2] bg-white/95 px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-8px_24px_-16px_rgba(15,18,56,0.3)] backdrop-blur lg:static lg:mt-5 lg:justify-between lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
              <button onClick={() => goTo(Math.max(0, step - 1))} disabled={step === 0} aria-label="Étape précédente" className="focus-ring inline-flex h-12 min-w-[48px] items-center justify-center gap-2 rounded-xl border border-[#DCD8E6] px-3 text-[15px] font-medium hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50 lg:h-[40px] lg:rounded-lg lg:px-4">
                <ChevronLeft size={18} /> <span className="hidden min-[400px]:inline">Précédent</span>
              </button>
              <button type="button" onClick={() => setSheet(true)} data-testid="open-preview" className="focus-ring inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-primary/50 px-3 text-[15px] font-semibold text-primary-deep hover:bg-primary-muted lg:hidden">
                <Eye size={18} /> <span className="min-[375px]:hidden">Aperçu</span><span className="hidden min-[375px]:inline">Voir l&apos;aperçu</span>
              </button>
              <span className="hidden text-[13px] text-ink-body/80 lg:inline">Étape {step + 1} sur {steps.length}</span>
              {isLast ? (
                <button onClick={finish} disabled={finishing} data-testid="finish-cv" className="focus-ring inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 lg:h-[40px] lg:flex-none lg:rounded-lg lg:px-5 text-[15px] font-medium text-white shadow-glow hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70">
                  {finishing ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />} Terminé
                </button>
              ) : (
                <button onClick={next} data-testid="next-step" className="focus-ring inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 lg:h-[40px] lg:flex-none lg:rounded-lg lg:px-5 text-[15px] font-medium text-white hover:bg-primary-hover">
                  Continuer <ChevronRight size={18} />
                </button>
              )}
            </div>
          </div>
          </>
          )}
        </main>

        {/* Aperçu */}
        <section id="apercu" aria-label="Aperçu en direct" className="hidden border-t border-[#ECE9F2] bg-white px-4 py-5 sm:px-5 lg:col-span-2 lg:block xl:col-span-1 xl:border-l xl:border-t-0">
          <div className="flex items-center gap-3">
            <h2 className="text-[16px] font-semibold">Aperçu en direct</h2>
            <RefreshCw size={17} className="text-primary-deep" />
            <span className="rounded-md border border-[#E8E5EF] px-2 py-1 text-[11px] font-medium">{mode === "local" ? "Mode Local Afrique" : "International ATS"}</span>
          </div>
          <div className="mx-auto mt-3 max-w-[460px]">
            <div className="mb-3"><ColorPicker value={data.couleur} onChange={setColor} /></div>
            <details className="group mb-3 rounded-xl border border-[#ECE9F2] bg-white" data-testid="design-desktop">
              <summary className="focus-ring flex min-h-[44px] cursor-pointer list-none items-center justify-between rounded-xl px-3 text-[14px] font-semibold">Personnaliser la mise en page <span className="text-primary-deep transition group-open:rotate-180">▾</span></summary>
              <div className="px-3 pb-3"><DesignPanel data={data} update={update} mode={mode} /></div>
            </details>
            <div className="overflow-hidden rounded-xl shadow-[0_10px_40px_-12px_rgba(76,47,175,0.35)]"><ScaledA4 base={595}><CvPreview data={data} mode={mode} /></ScaledA4></div>
          </div>
        </section>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)} full title="Aperçu de ton CV" testid="preview-sheet"
        footer={<div className="flex gap-2"><button onClick={exportDocx} disabled={exportingDocx} className="focus-ring inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-primary/50 text-[15px] font-semibold text-primary-deep">{exportingDocx ? <Loader2 size={18} className="animate-spin" /> : <FileText size={18} />} Word</button><button onClick={exportPdf} disabled={exporting} className="focus-ring inline-flex h-12 flex-[2] items-center justify-center gap-2 rounded-xl bg-primary text-[15px] font-semibold text-white shadow-glow">{exporting ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />} Télécharger PDF</button></div>}>
        <p className="mb-3 inline-flex rounded-md border border-[#E8E5EF] px-2 py-1 text-[12.5px] font-medium">{mode === "local" ? "Mode Local Afrique" : "International ATS"}</p>
        <div className="mb-3"><TemplatePicker value={data.template} onChange={(t) => update("template", t)} mode={mode} couleur={data.couleur} /></div>
        <div className="mb-4"><ColorPicker value={data.couleur} onChange={setColor} idPrefix="sheet-color" /></div>
        <details className="group mb-4 rounded-xl border border-[#ECE9F2] bg-white" data-testid="design-sheet">
          <summary className="focus-ring flex min-h-[48px] cursor-pointer list-none items-center justify-between rounded-xl px-3 text-[15px] font-semibold">Police, photo et sections <span className="text-primary-deep transition group-open:rotate-180">▾</span></summary>
          <div className="px-3 pb-3"><DesignPanel data={data} update={update} mode={mode} /></div>
        </details>
        <ScaledA4 base={595}><CvPreview data={data} mode={mode} /></ScaledA4>
      </Sheet>
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className={cn("fixed bottom-[calc(84px+env(safe-area-inset-bottom))] left-1/2 z-[80] flex w-max max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-2 rounded-xl px-4 py-3 lg:bottom-5 text-sm font-medium shadow-card", toast.kind === "ok" ? "bg-dark text-white" : "bg-danger text-white")}
          >
            {toast.kind === "ok" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />} {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CompletionPanel({ name, onPdf, onDocx, onScores, onEdit, exporting, exportingDocx, color, onColor }: {
  name: string; onPdf: () => void; onDocx: () => void; onScores: () => void; onEdit: () => void; exporting: boolean; exportingDocx: boolean;
  color: string; onColor: (hex: string) => void;
}) {
  const btn = "focus-ring flex h-[54px] w-full items-center gap-3 rounded-xl border px-4 text-left text-[15px] font-semibold transition-colors disabled:opacity-60";
  return (
    <motion.section data-testid="cv-complete" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="rounded-2xl border border-[#E8E5EF] bg-white p-6 shadow-[0_10px_40px_-18px_rgba(76,47,175,0.45)] sm:p-8">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-success-bg text-success-text"><PartyPopper size={32} strokeWidth={1.6} /></span>
      <h1 className="mt-5 text-[28px] font-bold tracking-[-0.02em] text-ink">Ton CV est prêt{name ? `, ${name.split(" ")[0]}` : ""} !</h1>
      <p className="mt-1.5 text-[14.5px] text-ink-body/80">Toutes les informations obligatoires sont complètes et ton CV est enregistré. Que veux-tu faire maintenant ?</p>
      <div className="mt-5"><ColorPicker value={color} onChange={onColor} idPrefix="done-color" /></div>
      <div className="mt-4 grid gap-3">
        <button onClick={onPdf} disabled={exporting} data-testid="done-pdf" className={cn(btn, "border-primary bg-primary text-white shadow-glow hover:bg-primary-hover")}>
          {exporting ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />} Télécharger PDF
        </button>
        <button onClick={onDocx} disabled={exportingDocx} data-testid="done-docx" className={cn(btn, "border-primary/50 bg-white text-primary-deep hover:bg-primary-muted")}>
          {exportingDocx ? <Loader2 size={20} className="animate-spin" /> : <FileText size={20} />} Télécharger Word
        </button>
        <button onClick={onScores} data-testid="done-scores" className={cn(btn, "border-primary/50 bg-white text-primary-deep hover:bg-primary-muted")}>
          <Gauge size={20} /> Calculer mon score ATS
        </button>
        <Link href="/dashboard" data-testid="done-dashboard" className={cn(btn, "border-[#E2DEEA] bg-white text-ink hover:bg-surface")}>
          <LayoutDashboard size={20} /> Retour au dashboard
        </Link>
      </div>
      <button onClick={onEdit} className="focus-ring mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded text-[14px] font-medium text-primary hover:underline"><Pencil size={15} /> Continuer à modifier mon CV</button>
    </motion.section>
  );
}
