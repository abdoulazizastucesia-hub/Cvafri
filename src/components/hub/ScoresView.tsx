"use client";

import { motion } from "framer-motion";
import { ArcGauge } from "@/components/ui/ArcGauge";
import { AlertTriangle, CheckCircle2, Download, FileText, Info, RefreshCw, ShieldCheck, Sparkles, XCircle, MoveHorizontal } from "lucide-react";

// Données de démonstration — seront produites par lib/scoring en V1 complète.
const technical = {
  value: 78,
  checks: [
    { ok: true, title: "Contact", desc: "Nom, téléphone, email et LinkedIn présents." },
    { ok: false, title: "Mots-clés", desc: "Certains mots-clés importants manquants ou à renforcer." },
    { ok: false, title: "Format ATS", desc: "Utilise des titres standards et évite les tableaux/graphiques." },
    { ok: false, title: "Sections", desc: "Ajoute ou explicite les sections manquantes (ex. : Résumé, Certifications)." },
  ],
};
const matching = {
  value: 91,
  present: ["Gestion de projet", "Agile", "SCRUM", "Digital", "Roadmap", "Stakeholders", "Reporting"],
  presentMore: 3,
  missing: ["SEO", "Analytics", "Transformation digitale", "Jira", "Change management"],
  missingMore: 2,
};

const ease = [0.22, 1, 0.36, 1] as const;

export function ScoresView() {
  return (
    <main className="flex min-h-[100dvh] flex-col px-4 pb-6 sm:px-6 lg:px-5">
      {/* En-tête */}
      <header className="-mx-4 flex flex-col gap-4 border-b border-[#EEEBF3] px-4 pb-3 pt-5 sm:-mx-6 sm:flex-row sm:items-start sm:justify-between sm:px-6 lg:-mx-5 lg:px-6">
        <div>
          <h1 className="text-[30px] font-bold tracking-[-0.02em] text-ink">Tes scores</h1>
          <span className="mt-2 block h-[3px] w-[52px] rounded-full bg-primary" />
        </div>
        <div className="flex items-start gap-3 sm:pr-4">
          <ShieldCheck size={26} strokeWidth={1.5} className="mt-0.5 text-ink" />
          <div className="text-[14.5px] leading-snug">
            <p className="font-semibold text-ink">Analyse basée sur l&apos;offre :</p>
            <p className="text-ink-body/80">Chef de projet digital (CDI) – Paris</p>
          </div>
        </div>
      </header>

      <div className="mt-4 grid flex-1 gap-4 xl:grid-cols-2 xl:gap-[19px]">
        {/* Carte 1 : technique */}
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="rounded-[14px] border border-[#EEEBF3] bg-white px-5 pb-4 pt-4 shadow-[0_2px_12px_rgba(15,18,56,0.05)]">
          <h2 className="flex items-center gap-2 text-[19px] font-semibold text-ink">Score ATS technique <Info size={17} className="text-ink-secondary" /></h2>
          <p className="mt-1 text-[13px] text-ink-body/80">Évalue la compatibilité technique de ton CV avec les systèmes ATS.</p>
          <div className="mt-3">
            <ArcBlock value={technical.value} from="#F9A33E" to="#F37A10" color="#F47506" />
          </div>
          <div className="-mt-2 flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-warning-bg px-3 py-1 text-[13.5px] font-semibold text-warning-text">
              <AlertTriangle size={15} className="fill-warning-text text-white" /> Optimisable
            </span>
          </div>
          <p className="mx-auto mt-2 max-w-[300px] text-center text-[13px] leading-snug text-ink-body">Ton CV est bien structuré, mais quelques ajustements peuvent améliorer sa lisibilité ATS.</p>
          <div className="mt-3 border-t border-[#EEEBF3] pt-3">
            <h3 className="text-[15px] font-semibold text-ink">Éléments à améliorer</h3>
            <ul className="mt-2 space-y-2">
              {technical.checks.map((c) => (
                <li key={c.title} className="flex gap-3">
                  {c.ok ? (
                    <CheckCircle2 size={22} className="mt-0.5 shrink-0 fill-[#2CB546] text-white" />
                  ) : (
                    <XCircle size={22} strokeWidth={1.6} className="mt-0.5 shrink-0 text-[#E78F3D]" />
                  )}
                  <div className="leading-tight">
                    <p className="text-[13.5px] font-medium text-ink">{c.title}</p>
                    <p className="text-[11.5px] text-ink-body/80">{c.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </motion.section>

        {/* Carte 2 : matching */}
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08, ease }} className="rounded-[14px] border border-[#EEEBF3] bg-white px-5 pb-4 pt-4 shadow-[0_2px_12px_rgba(15,18,56,0.05)]">
          <h2 className="flex items-center gap-2 text-[19px] font-semibold text-ink">Matching CV <MoveHorizontal size={18} /> offre <Info size={17} className="text-ink-secondary" /></h2>
          <p className="mt-1 text-[13px] text-ink-body/80">Mesure la correspondance sémantique entre ton CV et l&apos;offre d&apos;emploi.</p>
          <div className="mt-3">
            <ArcBlock value={matching.value} from="#5FD07A" to="#22B04B" color="#18A944" />
          </div>
          <div className="-mt-2 flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-success-bg px-3 py-1 text-[13.5px] font-semibold text-ink">
              <CheckCircle2 size={16} className="fill-[#2CB546] text-white" /> Très bonne correspondance
            </span>
          </div>
          <p className="mt-2 text-center text-[13px] text-ink-body">Ton CV correspond fortement au poste recherché.</p>
          <div className="mt-3 border-t border-[#EEEBF3] pt-3">
            <h3 className="flex items-center gap-2 text-[15px] font-semibold text-ink">
              Mots-clés / Compétences présents <MoveHorizontal size={16} /> <CheckCircle2 size={18} className="fill-[#2CB546] text-white" />
            </h3>
            <ChipList items={matching.present} more={matching.presentMore} tone="present" />
          </div>
          <div className="mt-3 border-t border-[#EEEBF3] pt-3">
            <h3 className="flex items-center gap-2 text-[15px] font-semibold text-ink">
              Mots-clés / Compétences manquants <XCircle size={18} className="fill-[#E78F3D] text-white" />
            </h3>
            <ChipList items={matching.missing} more={matching.missingMore} tone="missing" />
          </div>
        </motion.section>
      </div>

      {/* Barre d'amélioration continue */}
      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15, ease }} className="mt-4 flex flex-col gap-4 rounded-[14px] border border-[#ECE6FB] bg-[#F9F7FE] p-4 md:flex-row md:items-center md:px-4">
        <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-[#ECE5FD] text-primary">
          <FileText size={24} className="fill-primary text-white" strokeWidth={1.5} />
        </span>
        <div className="flex-1">
          <p className="text-[15px] font-semibold text-ink">Améliore ton CV en continu</p>
          <p className="text-[13px] leading-snug text-ink-body/80">Colle une nouvelle offre ou modifie la tienne pour relancer l&apos;analyse et suivre tes progrès.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {/* AI_PLUGIN_POINT: suggestions d'amélioration générées par un modèle */}
          <button className="focus-ring inline-flex h-[40px] items-center gap-2 rounded-lg bg-primary px-5 text-[15px] font-medium text-white shadow-glow hover:bg-primary-hover">
            <Sparkles size={18} className="fill-white" /> Améliorer mon CV
          </button>
          <button className="focus-ring inline-flex h-[40px] items-center gap-2 rounded-lg border border-primary/50 bg-white px-5 text-[15px] font-medium text-primary-deep hover:bg-primary-muted">
            <Download size={18} /> Télécharger le rapport
          </button>
        </div>
      </motion.section>
      <footer className="mt-3 flex flex-col justify-between gap-2 text-[11.5px] text-ink-body/80 sm:flex-row">
        <p>Les scores sont indicatifs et basés sur les bonnes pratiques ATS courantes.</p>
        <p className="flex items-center gap-1.5"><RefreshCw size={13} /> Analyse effectuée le 11 octobre 2026 à 18:30</p>
      </footer>
    </main>
  );
}


function ArcBlock({ value, from, to, color }: { value: number; from: string; to: string; color: string }) {
  return <ArcGauge value={value} from={from} to={to} textColor={color} size={236} stroke={27} />;
}

function ChipList({ items, more, tone }: { items: string[]; more: number; tone: "present" | "missing" }) {
  const cls = tone === "present" ? "border-[#E9E3FB] bg-[#F7F3FE] text-[#4C3FA8]" : "border-[#ECE9F3] bg-[#F8F6FC] text-ink";
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {items.map((k) => (
        <span key={k} className={`rounded-md border px-2.5 py-1 text-[12.5px] font-medium ${cls}`}>{k}</span>
      ))}
      <span className={`rounded-md border px-2.5 py-1 text-[12.5px] font-medium ${cls}`}>+{more}</span>
    </div>
  );
}

