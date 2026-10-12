"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2, ClipboardPaste, Copy, Gauge, Plus, Search, Target, XCircle } from "lucide-react";
import { HubTopBar } from "@/components/hub/HubDashboard";
import { normalizeCvData, type CvData } from "@/components/cv/types";
import { computeMatch, type MatchResult } from "@/lib/scoring/matching";
import { highlightSegments } from "@/lib/scoring/highlight";
import { stems } from "@/lib/scoring/text";
import { OFFER_KEY, SAMPLE_OFFER, SAMPLE_OFFER_TITLE } from "@/lib/templates/sample-offer";
import { cn } from "@/lib/cn";
import { Btn, Card, EmptyState, Field, api, useToast } from "./ui";

type CvOpt = { id: string; title: string; mode: string };
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
export { OFFER_KEY };

export function Adapter({ cvs, initialCv }: { cvs: CvOpt[]; initialCv: string | null }) {
  const toast = useToast();
  const router = useRouter();
  const [cvId, setCvId] = useState(initialCv && cvs.some((c) => c.id === initialCv) ? initialCv : cvs[0]?.id ?? "");
  const [offerTitle, setOfferTitle] = useState("");
  const [offer, setOffer] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ match: MatchResult; cv: CvData; cvTitle: string; text: string; title: string } | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [copyTitle, setCopyTitle] = useState("");
  const [poste, setPoste] = useState("");
  const [dup, setDup] = useState(false);

  const analyse = async () => {
    if (!cvId) return toast("err", "Choisis un CV.");
    if (offer.trim().split(/\s+/).length < 8) return toast("err", "Colle le texte complet de l'offre (au moins quelques lignes).");
    setBusy(true);
    const r = await api<{ cv: { title: string; data: unknown } }>(`/api/cvs/${cvId}`);
    setBusy(false);
    if (!r.ok) return toast("err", r.error);
    const cv: CvData = { ...normalizeCvData(r.data.cv.data), photo: "" };
    const match = computeMatch(cv, offer, offerTitle);
    setRes({ match, cv, cvTitle: r.data.cv.title, text: offer, title: offerTitle });
    setPicked(new Set(match.keywords.filter((k) => !k.present && k.kind === "skill").map((k) => k.term)));
    setCopyTitle(`${r.data.cv.title} — ${offerTitle.trim() || "version adaptée"}`.slice(0, 120));
    setPoste(offerTitle.replace(/\s+[—–-]\s+.*$/, "").trim() || cv.posteVise);
    window.setTimeout(() => document.getElementById("adapter-result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const segments = useMemo(() => (res ? highlightSegments(res.text, res.match.keywords.map((k) => ({ term: k.term, stems: stems(k.term), present: k.present }))) : []), [res]);

  const duplicate = async () => {
    if (!res) return;
    setDup(true);
    const r = await api<{ cv: { id: string }; added: string[] }>(`/api/cvs/${cvId}/duplicate`, { method: "POST", body: { title: copyTitle.trim() || "CV adapté", addSkills: [...picked].map(cap), posteVise: poste.trim() || undefined } });
    setDup(false);
    if (!r.ok) return toast("err", r.error);
    toast("ok", `Version adaptée créée (${r.data.added.length} compétence${r.data.added.length > 1 ? "s" : ""} ajoutée${r.data.added.length > 1 ? "s" : ""}).`);
    router.push(`/dashboard/cv?id=${r.data.cv.id}`);
  };

  const toScores = () => {
    sessionStorage.setItem(OFFER_KEY, JSON.stringify({ cvId, title: offerTitle, text: offer }));
    router.push("/dashboard/scores?nouvelle=1");
  };

  if (!cvs.length) {
    return (
      <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
        <HubTopBar title="Adapter à une offre" subtitle="Compare ton CV à une offre et crée une version ciblée." />
        <Card className="mt-6"><EmptyState icon={Target} title="Crée d'abord un CV" text="L'adaptation part d'un CV existant." action={<Link href="/dashboard/cv" className="focus-ring inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-white">Créer un CV</Link>} /></Card>
      </main>
    );
  }

  const m = res?.match;
  const present = m?.keywords.filter((k) => k.present) ?? [];
  const missing = m?.keywords.filter((k) => !k.present) ?? [];
  const tone = m ? (m.score >= 75 ? "#22B04B" : m.score >= 50 ? "#F5821F" : "#DC2626") : "#6236E8";

  return (
    <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
      <HubTopBar title="Adapter à une offre" subtitle="Colle une offre : CVafri extrait les mots-clés, repère ceux qui manquent à ton CV et crée une version adaptée." />
      <Card className="mt-6">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Field id="ad-cv" label="CV de départ">
            <select id="ad-cv" value={cvId} onChange={(e) => setCvId(e.target.value)} className="input mt-1 h-[40px] py-0">
              {cvs.map((c) => <option key={c.id} value={c.id}>{c.title} · {c.mode === "INTERNATIONAL" ? "International" : "Local"}</option>)}
            </select>
          </Field>
          <Field id="ad-title" label="Intitulé de l'offre">
            <input id="ad-title" value={offerTitle} onChange={(e) => setOfferTitle(e.target.value)} placeholder="Ex. : Comptable confirmé(e) — Ouagadougou" className="input mt-1 h-12 sm:h-[40px]" />
          </Field>
        </div>
        <div className="mt-4">
          <div className="flex items-end justify-between gap-2">
            <label htmlFor="ad-offer" className="text-[13px] font-semibold text-ink">Texte de l&apos;offre</label>
            <button type="button" onClick={() => { setOffer(SAMPLE_OFFER); setOfferTitle(SAMPLE_OFFER_TITLE); }} className="focus-ring inline-flex min-h-[44px] items-center gap-1 rounded text-[14px] font-medium text-primary sm:min-h-0 sm:text-[12.5px] hover:underline"><ClipboardPaste size={14} /> Coller un exemple</button>
          </div>
          <textarea id="ad-offer" value={offer} onChange={(e) => setOffer(e.target.value)} rows={7} maxLength={20000} placeholder="Colle ici l'annonce complète : missions, profil recherché, compétences…" className="input mt-1 min-h-[150px] py-2.5 leading-relaxed" />
          <p className="mt-1 text-right text-[13px] sm:text-[11.5px] text-ink-secondary">{offer.length.toLocaleString("fr-FR")} / 20 000</p>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <Btn onClick={analyse} loading={busy} data-testid="analyze-offer"><Search size={16} /> Analyser l&apos;offre</Btn>
          <Btn variant="ghost" onClick={toScores} disabled={!offer.trim()}><Gauge size={16} /> Score ATS complet</Btn>
        </div>
      </Card>

      {res && m && (
        <motion.div id="adapter-result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-5 grid scroll-mt-4 gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <Card>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[17px] font-semibold">Mots-clés dans l&apos;offre</h2>
              <div className="flex gap-3 text-[13px] sm:text-[11.5px] text-ink-secondary">
                <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-success-bg ring-1 ring-success/40" /> dans ton CV</span>
                <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-warning-bg ring-1 ring-warning/50" /> manquant</span>
              </div>
            </div>
            <div className="mt-3 max-h-[440px] overflow-auto whitespace-pre-wrap rounded-xl border border-[#EEEBF3] bg-surface-2 p-4 text-[13.5px] leading-[1.75] text-ink-body" data-testid="offer-highlight">
              {segments.map((s, i) => s.kw ? (
                <mark key={i} title={s.kw.present ? "Présent dans ton CV" : "Absent de ton CV"} className={cn("rounded px-0.5 font-medium", s.kw.present ? "bg-success-bg text-success-text" : "bg-warning-bg text-warning-text underline decoration-warning decoration-2 underline-offset-2")} data-present={s.kw.present}>{s.text}</mark>
              ) : <span key={i}>{s.text}</span>)}
            </div>
          </Card>
          <div className="space-y-5">
            <Card>
              <div className="flex items-center gap-4">
                <div className="relative h-[84px] w-[84px] shrink-0">
                  <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="#EEEAF8" strokeWidth="3.5" />
                    <motion.circle cx="18" cy="18" r="15.5" fill="none" stroke={tone} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={97.4} initial={{ strokeDashoffset: 97.4 }} animate={{ strokeDashoffset: 97.4 * (1 - m.score / 100) }} transition={{ duration: 0.8 }} />
                  </svg>
                  <span className="absolute inset-0 grid place-items-center font-mono text-[22px] font-semibold" style={{ color: tone }} data-testid="adapter-score">{m.score}</span>
                </div>
                <div>
                  <p className="text-[12.5px] text-ink-secondary">Correspondance de « {res.cvTitle} »</p>
                  <p className="text-[19px] font-semibold text-ink">{m.label}</p>
                  <p className="text-[12.5px] text-ink-body/80">{present.length} mot{present.length > 1 ? "s" : ""}-clé{present.length > 1 ? "s" : ""} présent{present.length > 1 ? "s" : ""} · {missing.length} manquant{missing.length > 1 ? "s" : ""}</p>
                </div>
              </div>
              <h3 className="mt-4 flex items-center gap-2 text-[14px] font-semibold"><CheckCircle2 size={17} className="fill-[#2CB546] text-white" /> Présents</h3>
              <div className="mt-2 flex flex-wrap gap-2" data-testid="kw-present">
                {present.map((k) => <span key={k.term} className="rounded-md border border-[#E9E3FB] bg-[#F7F3FE] px-2.5 py-1 text-[12.5px] font-medium text-[#4C3FA8]">{cap(k.term)}</span>)}
                {!present.length && <span className="text-[12.5px] text-ink-secondary">Aucun pour l&apos;instant.</span>}
              </div>
              <h3 className="mt-4 flex items-center gap-2 text-[14px] font-semibold"><XCircle size={17} className="fill-[#E78F3D] text-white" /> Manquants <span className="font-normal text-ink-secondary">— clique pour les ajouter à la version adaptée</span></h3>
              <div className="mt-2 flex flex-wrap gap-2" data-testid="kw-missing">
                {missing.map((k) => {
                  const on = picked.has(k.term);
                  return (
                    <button key={k.term} aria-pressed={on} onClick={() => setPicked((p) => { const n = new Set(p); if (on) n.delete(k.term); else n.add(k.term); return n; })} className={cn("focus-ring inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[12.5px] font-medium transition-colors", on ? "border-primary bg-primary text-white" : "border-[#F3D9BE] bg-warning-bg text-warning-text hover:border-warning")}>
                      {on ? <CheckCircle2 size={13} /> : <Plus size={13} />} {cap(k.term)}
                    </button>
                  );
                })}
                {!missing.length && <span className="text-[12.5px] text-success-text">Ton CV couvre tous les mots-clés détectés.</span>}
              </div>
              {m.improvements.length > 0 && (
                <ul className="mt-4 space-y-1.5 border-t border-line pt-3 text-[12.5px] text-ink-body">
                  {m.improvements.slice(0, 4).map((t) => <li key={t} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{t}</li>)}
                </ul>
              )}
            </Card>
            <Card>
              <h2 className="text-[17px] font-semibold">Créer une version adaptée</h2>
              <p className="mt-1 text-[12.5px] text-ink-body/80">Une copie de ton CV est créée avec le poste visé de l&apos;offre et les {picked.size} compétence{picked.size > 1 ? "s" : ""} sélectionnée{picked.size > 1 ? "s" : ""}. Ton CV d&apos;origine n&apos;est pas modifié.</p>
              <div className="mt-3 grid gap-3">
                <Field id="ad-copy-title" label="Nom de la copie"><input id="ad-copy-title" value={copyTitle} onChange={(e) => setCopyTitle(e.target.value)} maxLength={120} className="input mt-1 h-12 sm:h-[38px]" /></Field>
                <Field id="ad-poste" label="Poste visé"><input id="ad-poste" value={poste} onChange={(e) => setPoste(e.target.value)} maxLength={200} className="input mt-1 h-12 sm:h-[38px]" /></Field>
              </div>
              <Btn className="mt-4 w-full" onClick={duplicate} loading={dup} data-testid="duplicate-cv"><Copy size={16} /> Dupliquer et modifier</Btn>
            </Card>
          </div>
        </motion.div>
      )}
    </main>
  );
}
