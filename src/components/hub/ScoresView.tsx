"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArcGauge } from "@/components/ui/ArcGauge";
import { AlertTriangle, CheckCircle2, ChevronDown, ClipboardPaste, Download, FileText, History, Info, MoveHorizontal, RefreshCw, ShieldCheck, Sparkles, Trash2, XCircle } from "lucide-react";
import type { Analysis, AtsCheck } from "@/lib/scoring";
import type { ReportRow } from "@/lib/applications";
import { SAMPLE_OFFER, SAMPLE_OFFER_TITLE } from "@/lib/templates/sample-offer";
import { OFFER_KEY } from "@/lib/templates/sample-offer";
import { Btn, ConfirmDialog, Field, api, downloadPdf, useToast } from "@/components/modules/ui";
import { cn } from "@/lib/cn";

export type CurrentReport = { id: string; cvId: string | null; cvTitle: string; offerTitle: string; mode: string; createdAt: string; result: Analysis };
type CvOpt = { id: string; title: string; mode: string };

const ease = [0.22, 1, 0.36, 1] as const;
const band = (v: number) => (v >= 75 ? "good" : v >= 50 ? "mid" : "low");
const GAUGE = {
  good: { from: "#5FD07A", to: "#22B04B", color: "#18A944", badge: "bg-success-bg text-success-text" },
  mid: { from: "#F9A33E", to: "#F37A10", color: "#F47506", badge: "bg-warning-bg text-warning-text" },
  low: { from: "#F27C7C", to: "#DC2626", color: "#DC2626", badge: "bg-danger/10 text-danger" },
} as const;
const ATS_TEXT = { good: "Ton CV est bien lisible par les logiciels de recrutement.", mid: "Ton CV est bien structuré, mais quelques ajustements peuvent améliorer sa lisibilité ATS.", low: "Plusieurs éléments empêchent une bonne lecture de ton CV par les ATS." };
const MATCH_TEXT = { good: "Ton CV correspond fortement au poste recherché.", mid: "Ton CV correspond en partie : ajoute les mots-clés manquants.", low: "Ton CV est éloigné de l'offre : adapte-le avant d'envoyer." };
const fmt = (iso: string) => new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(" ", " ").replace(/ (\d{2}:\d{2})$/, " à $1");

export function ScoresView({ cvs, reports, current, openForm }: { cvs: CvOpt[]; reports: ReportRow[]; current: CurrentReport | null; openForm: boolean }) {
  const [formOpen, setFormOpen] = useState(openForm || !current);
  const [allChecks, setAllChecks] = useState(false);
  const [dl, setDl] = useState(false);
  const toast = useToast();
  const r = current?.result;
  const ats = r?.ats;
  const match = r?.match ?? null;

  const sortedChecks: AtsCheck[] = ats ? [...ats.checks].sort((a, b) => ["fail", "warn", "pass"].indexOf(a.status) - ["fail", "warn", "pass"].indexOf(b.status) || b.weight - a.weight) : [];
  const plan = [...new Set([...(match?.improvements ?? []), ...(ats?.improvements ?? [])])];

  const download = async () => {
    if (!current) return;
    setDl(true);
    const err = await downloadPdf(`/api/scores/${current.id}/pdf`, "Rapport-CVafri.pdf");
    setDl(false);
    if (err) toast("err", err);
  };

  return (
    <main className="flex min-h-[100dvh] flex-col px-4 pb-6 sm:px-6 lg:px-5">
      <header className="-mx-4 flex flex-col gap-4 border-b border-[#EEEBF3] px-4 pb-3 pt-5 sm:-mx-6 sm:flex-row sm:items-start sm:justify-between sm:px-6 lg:-mx-5 lg:px-6">
        <div>
          <h1 className="text-[30px] font-bold tracking-[-0.02em] text-ink">Tes scores</h1>
          <span className="mt-2 block h-[3px] w-[52px] rounded-full bg-primary" />
        </div>
        {current && (
          <div className="flex items-start gap-3 sm:pr-4">
            <ShieldCheck size={26} strokeWidth={1.5} className="mt-0.5 text-ink" />
            <div className="text-[14.5px] leading-snug" data-testid="score-offer">
              <p className="font-semibold text-ink">{match ? "Analyse basée sur l'offre :" : "Analyse technique (sans offre)"}</p>
              <p className="text-ink-body/80">{match ? current.offerTitle || "Offre sans titre" : "Ajoute une offre pour calculer le matching"} · CV « {current.cvTitle} »</p>
            </div>
          </div>
        )}
      </header>

      <AnimatePresence initial={false}>
        {formOpen && <AnalyseForm cvs={cvs} defaultCv={current?.cvId ?? null} onClose={current ? () => setFormOpen(false) : undefined} />}
      </AnimatePresence>

      {current && ats && (
        <>
          <div className="mt-4 grid gap-4 xl:grid-cols-2 xl:gap-[19px]">
            <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="rounded-[14px] border border-[#EEEBF3] bg-white px-5 pb-4 pt-4 shadow-[0_2px_12px_rgba(15,18,56,0.05)]" data-testid="ats-card">
              <h2 className="flex items-center gap-2 text-[19px] font-semibold text-ink">Score ATS technique <span title="Structure, contact, dates, puces, mots-clés, longueur, conformité au mode (Local / International)."><Info size={17} className="text-ink-secondary" /></span></h2>
              <p className="mt-1 text-[13px] text-ink-body/80">Évalue la compatibilité technique de ton CV avec les systèmes ATS.</p>
              <div className="mt-3"><Gauge value={ats.score} /></div>
              <div className="-mt-2 flex justify-center">
                <span className={cn("inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-[13.5px] font-semibold", GAUGE[band(ats.score)].badge)} data-testid="ats-score" data-score={ats.score}>
                  {band(ats.score) === "good" ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />} {ats.label}
                </span>
              </div>
              <p className="mx-auto mt-2 max-w-[320px] text-center text-[13px] leading-snug text-ink-body">{ATS_TEXT[band(ats.score)]}</p>
              <div className="mt-3 border-t border-[#EEEBF3] pt-3">
                <h3 className="text-[15px] font-semibold text-ink">Critères analysés</h3>
                <ul className="mt-2 space-y-2" data-testid="ats-checks">
                  {(allChecks ? sortedChecks : sortedChecks.slice(0, 5)).map((c) => (
                    <li key={c.id} className="flex gap-3">
                      {c.status === "pass" ? <CheckCircle2 size={22} className="mt-0.5 shrink-0 fill-[#2CB546] text-white" /> : c.status === "warn" ? <AlertTriangle size={21} strokeWidth={1.7} className="mt-0.5 shrink-0 text-[#E78F3D]" /> : <XCircle size={22} strokeWidth={1.6} className="mt-0.5 shrink-0 text-danger" />}
                      <div className="leading-tight">
                        <p className="text-[13.5px] font-medium text-ink">{c.title}</p>
                        <p className="text-[13px] sm:text-[11.5px] text-ink-body/80">{c.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                {sortedChecks.length > 5 && (
                  <button onClick={() => setAllChecks((v) => !v)} className="focus-ring mt-1 inline-flex min-h-[44px] items-center gap-1 rounded text-[14px] sm:mt-2 sm:min-h-0 sm:text-[12.5px] font-medium text-primary hover:underline">
                    <ChevronDown size={14} className={cn("transition-transform", allChecks && "rotate-180")} /> {allChecks ? "Réduire" : `Voir les ${sortedChecks.length} critères`}
                  </button>
                )}
              </div>
            </motion.section>

            <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08, ease }} className="rounded-[14px] border border-[#EEEBF3] bg-white px-5 pb-4 pt-4 shadow-[0_2px_12px_rgba(15,18,56,0.05)]" data-testid="match-card">
              <h2 className="flex items-center gap-2 text-[19px] font-semibold text-ink">Matching CV <MoveHorizontal size={18} /> offre <span title="Compétences et mots-clés (50 %), intitulé (15 %), expérience (15 %), niveau d'études (10 %), années (10 %)."><Info size={17} className="text-ink-secondary" /></span></h2>
              <p className="mt-1 text-[13px] text-ink-body/80">Mesure la correspondance entre ton CV et l&apos;offre d&apos;emploi.</p>
              {match ? (
                <>
                  <div className="mt-3"><Gauge value={match.score} /></div>
                  <div className="-mt-2 flex justify-center">
                    <span className={cn("inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-[13.5px] font-semibold", GAUGE[band(match.score)].badge)} data-testid="match-score" data-score={match.score}>
                      {band(match.score) === "good" ? <CheckCircle2 size={16} /> : <AlertTriangle size={15} />} {match.label}
                    </span>
                  </div>
                  <p className="mt-2 text-center text-[13px] text-ink-body">{MATCH_TEXT[band(match.score)]}</p>
                  <div className="mt-3 border-t border-[#EEEBF3] pt-3">
                    <h3 className="flex items-center gap-2 text-[15px] font-semibold text-ink">Mots-clés / Compétences présents <CheckCircle2 size={18} className="fill-[#2CB546] text-white" /></h3>
                    <ChipList items={match.present} tone="present" testid="chips-present" />
                  </div>
                  <div className="mt-3 border-t border-[#EEEBF3] pt-3">
                    <h3 className="flex items-center gap-2 text-[15px] font-semibold text-ink">Mots-clés / Compétences manquants <XCircle size={18} className="fill-[#E78F3D] text-white" /></h3>
                    <ChipList items={match.missing} tone="missing" testid="chips-missing" />
                  </div>
                </>
              ) : (
                <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-[#DCD3F7] bg-surface-2 px-6 py-12 text-center">
                  <ClipboardPaste size={30} strokeWidth={1.5} className="text-primary" />
                  <p className="mt-3 text-[15px] font-semibold">Aucune offre analysée</p>
                  <p className="mt-1 max-w-xs text-[13px] text-ink-body/80">Colle le texte d&apos;une offre pour mesurer la correspondance et voir les mots-clés manquants.</p>
                  <Btn className="mt-4" variant="soft" onClick={() => setFormOpen(true)}>Ajouter une offre</Btn>
                </div>
              )}
            </motion.section>
          </div>

          {plan.length > 0 && (
            <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.12, ease }} className="mt-4 rounded-[14px] border border-[#EEEBF3] bg-white px-5 py-4 shadow-[0_2px_12px_rgba(15,18,56,0.05)]">
              <h2 className="text-[16px] font-semibold text-ink">Plan d&apos;amélioration</h2>
              <ol className="mt-2 grid gap-x-6 gap-y-2 md:grid-cols-2" data-testid="improvements">
                {plan.slice(0, 8).map((t, i) => (
                  <li key={t} className="flex gap-2.5 text-[13px] leading-snug text-ink-body">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary-muted font-mono text-[11px] font-semibold text-primary">{i + 1}</span>{t}
                  </li>
                ))}
              </ol>
            </motion.section>
          )}

          <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15, ease }} className="mt-4 flex flex-col gap-4 rounded-[14px] border border-[#ECE6FB] bg-[#F9F7FE] p-4 md:flex-row md:items-center md:px-4">
            <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-[#ECE5FD] text-primary">
              <FileText size={24} className="fill-primary text-white" strokeWidth={1.5} />
            </span>
            <div className="flex-1">
              <p className="text-[15px] font-semibold text-ink">Améliore ton CV en continu</p>
              <p className="text-[13px] leading-snug text-ink-body/80">Modifie ton CV ou colle une nouvelle offre pour relancer l&apos;analyse et suivre tes progrès.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {current.cvId && (
                <Link href={`/dashboard/cv?id=${current.cvId}`} className="focus-ring inline-flex h-11 items-center gap-2 rounded-lg sm:h-[40px] bg-primary px-5 text-[15px] font-medium text-white shadow-glow hover:bg-primary-hover">
                  <Sparkles size={18} className="fill-white" /> Améliorer mon CV
                </Link>
              )}
              <button onClick={() => setFormOpen(true)} className="focus-ring inline-flex h-11 items-center gap-2 rounded-lg sm:h-[40px] border border-primary/50 bg-white px-4 text-[15px] font-medium text-primary-deep hover:bg-primary-muted" data-testid="new-analysis">
                <RefreshCw size={17} /> Nouvelle analyse
              </button>
              <button onClick={download} disabled={dl} className="focus-ring inline-flex h-11 items-center gap-2 rounded-lg sm:h-[40px] border border-primary/50 bg-white px-5 text-[15px] font-medium text-primary-deep hover:bg-primary-muted disabled:opacity-60" data-testid="download-report">
                <Download size={18} /> {dl ? "Préparation…" : "Télécharger le rapport"}
              </button>
            </div>
          </motion.section>
          <footer className="mt-3 flex flex-col justify-between gap-2 text-[13px] sm:text-[11.5px] text-ink-body/80 sm:flex-row">
            <p>Les scores sont indicatifs et basés sur les bonnes pratiques ATS courantes. Score global : {r.global}/100 (40 % technique, 60 % matching).</p>
            <p className="flex items-center gap-1.5"><RefreshCw size={13} /> Analyse effectuée le {fmt(current.createdAt)}</p>
          </footer>
        </>
      )}

      {reports.length > 0 && <HistoryList reports={reports} currentId={current?.id ?? null} />}
    </main>
  );
}

function Gauge({ value }: { value: number }) {
  const g = GAUGE[band(value)];
  return <ArcGauge value={value} from={g.from} to={g.to} textColor={g.color} size={236} stroke={27} />;
}

function ChipList({ items, tone, testid }: { items: string[]; tone: "present" | "missing"; testid: string }) {
  const [all, setAll] = useState(false);
  const cls = tone === "present" ? "border-[#E9E3FB] bg-[#F7F3FE] text-[#4C3FA8]" : "border-[#F3D9BE] bg-warning-bg text-warning-text";
  const shown = all ? items : items.slice(0, 8);
  return (
    <div className="mt-2 flex flex-wrap gap-2" data-testid={testid}>
      {shown.map((k) => <span key={k} className={`rounded-md border px-2.5 py-1 text-[12.5px] font-medium ${cls}`}>{k[0].toUpperCase() + k.slice(1)}</span>)}
      {items.length > 8 && <button onClick={() => setAll((v) => !v)} className={`focus-ring rounded-md border px-2.5 py-1 text-[12.5px] font-medium ${cls}`}>{all ? "Moins" : `+${items.length - 8}`}</button>}
      {!items.length && <span className="text-[12.5px] text-ink-secondary">{tone === "present" ? "Aucun mot-clé commun." : "Aucun — bravo !"}</span>}
    </div>
  );
}

function AnalyseForm({ cvs, defaultCv, onClose }: { cvs: CvOpt[]; defaultCv: string | null; onClose?: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const [cvId, setCvId] = useState(defaultCv && cvs.some((c) => c.id === defaultCv) ? defaultCv : cvs[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(OFFER_KEY);
      if (!raw) return;
      sessionStorage.removeItem(OFFER_KEY);
      const o = JSON.parse(raw) as { cvId?: string; title?: string; text?: string };
      if (o.cvId && cvs.some((c) => c.id === o.cvId)) setCvId(o.cvId);
      setTitle(o.title ?? "");
      setText(o.text ?? "");
    } catch { /* ignore */ }
  }, [cvs]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cvId) return toast("err", "Crée d'abord un CV.");
    setBusy(true);
    const r = await api<{ report: { id: string } }>("/api/scores", { method: "POST", body: { cvId, offerTitle: title, offerText: text } });
    if (!r.ok) { setBusy(false); return toast("err", r.error); }
    router.push(`/dashboard/scores?id=${r.data.report.id}`);
    router.refresh();
  };

  return (
    <motion.form onSubmit={submit} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden" data-testid="score-form">
      <div className="mt-4 rounded-[14px] border border-[#E5DDFB] bg-white p-5 shadow-[0_2px_12px_rgba(15,18,56,0.05)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-semibold text-ink">Nouvelle analyse</h2>
            <p className="text-[12.5px] text-ink-body/80">Choisis un CV et colle une offre (facultatif) : le score technique est toujours calculé, le matching seulement avec une offre.</p>
          </div>
          {onClose && <button type="button" onClick={onClose} className="focus-ring rounded-lg px-2 py-1 text-[13px] text-ink-secondary hover:bg-surface">Fermer</button>}
        </div>
        {cvs.length ? (
          <>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <Field id="sc-cv" label="CV à analyser">
                <select id="sc-cv" value={cvId} onChange={(e) => setCvId(e.target.value)} className="input mt-1 h-[40px] py-0">
                  {cvs.map((c) => <option key={c.id} value={c.id}>{c.title} · {c.mode === "INTERNATIONAL" ? "International" : "Local"}</option>)}
                </select>
              </Field>
              <Field id="sc-title" label="Intitulé de l'offre">
                <input id="sc-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} placeholder="Ex. : Chef de projet digital (CDI) — Dakar" className="input mt-1 h-12 sm:h-[40px]" />
              </Field>
            </div>
            <div className="mt-3">
              <div className="flex items-end justify-between">
                <label htmlFor="sc-offer" className="text-[13px] font-semibold text-ink">Texte de l&apos;offre</label>
                <button type="button" onClick={() => { setText(SAMPLE_OFFER); setTitle(SAMPLE_OFFER_TITLE); }} className="focus-ring inline-flex min-h-[44px] items-center gap-1 rounded text-[14px] font-medium text-primary sm:min-h-0 sm:text-[12.5px] hover:underline"><ClipboardPaste size={14} /> Coller un exemple</button>
              </div>
              <textarea id="sc-offer" value={text} onChange={(e) => setText(e.target.value)} rows={5} maxLength={20000} placeholder="Colle l'annonce : missions, profil, compétences…" className="input mt-1 min-h-[110px] py-2.5 leading-relaxed" />
            </div>
            <Btn type="submit" className="mt-3" loading={busy} data-testid="run-analysis"><ShieldCheck size={16} /> Lancer l&apos;analyse</Btn>
          </>
        ) : (
          <p className="mt-3 text-[13.5px]">Tu n&apos;as pas encore de CV. <Link href="/dashboard/cv" className="font-semibold text-primary underline">Crée ton premier CV</Link> pour obtenir un score.</p>
        )}
      </div>
    </motion.form>
  );
}

function HistoryList({ reports, currentId }: { reports: ReportRow[]; currentId: string | null }) {
  const router = useRouter();
  const toast = useToast();
  const [del, setDel] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pill = (v: number | null) => v === null ? <span className="text-ink-secondary">—</span> : <span className={cn("rounded-md px-2 py-0.5 font-mono text-[12px] font-semibold", GAUGE[band(v)].badge)}>{v}</span>;
  return (
    <section className="mt-6 rounded-[14px] border border-[#EEEBF3] bg-white p-5 shadow-[0_2px_12px_rgba(15,18,56,0.05)]">
      <h2 className="flex items-center gap-2 text-[16px] font-semibold"><History size={18} className="text-primary" /> Historique des analyses</h2>
      <ul className="mt-3 divide-y divide-line" data-testid="score-history">
        {reports.map((h) => (
          <li key={h.id} className={cn("flex flex-wrap items-center gap-3 py-2.5", h.id === currentId && "-mx-2 rounded-lg bg-primary-tile px-2")}>
            <Link href={`/dashboard/scores?id=${h.id}`} className="focus-ring min-h-[44px] min-w-0 flex-1 basis-full rounded py-0.5 sm:basis-auto">
              <p className="truncate text-[15px] font-semibold text-ink sm:text-[13.5px]">{h.offerTitle || "Analyse technique"}</p>
              <p className="truncate text-[13px] sm:text-[11.5px] text-ink-secondary">CV « {h.cvTitle} » · {new Date(h.createdAt).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
            </Link>
            <span className="flex items-center gap-1.5 text-[13px] sm:text-[11.5px] text-ink-secondary">ATS {pill(h.atsScore)}</span>
            <span className="flex items-center gap-1.5 text-[13px] sm:text-[11.5px] text-ink-secondary">Match {pill(h.matchScore)}</span>
            <button aria-label="Supprimer cette analyse" onClick={() => setDel(h.id)} className="focus-ring grid h-11 w-11 place-items-center rounded-lg text-ink-secondary sm:h-8 sm:w-8 hover:bg-danger/5 hover:text-danger"><Trash2 size={15} /></button>
          </li>
        ))}
      </ul>
      <ConfirmDialog open={!!del} busy={busy} title="Supprimer cette analyse ?" text="Elle sera retirée de ton historique." onCancel={() => setDel(null)} onConfirm={async () => {
        setBusy(true);
        const r = await api(`/api/scores/${del}`, { method: "DELETE" });
        setBusy(false);
        if (!r.ok) return toast("err", r.error);
        toast("ok", "Analyse supprimée.");
        const wasCurrent = del === currentId;
        setDel(null);
        if (wasCurrent) router.push("/dashboard/scores"); else router.refresh();
      }} />
    </section>
  );
}

