// Scanner d'offre — comparaison avec un CV et suggestions prêtes à l'emploi (règles, sans IA).
import { formationTitle, skillsList, type CvData } from "@/components/cv/types";
import { cvCorpus, cvLevel, experienceYears } from "../scoring/corpus";
import { nz, type OfferFields } from "./extract";

export type Item = { label: string; ok: boolean; detail?: string };
export type ScanComparison = {
  score: number;
  label: string;
  hard: Item[];
  soft: Item[];
  langues: Item[];
  diplome: Item | null;
  experience: Item | null;
  suggestions: {
    profil: string[];
    competences: string[];
    puces: string[];
    lettreAccroche: string;
  };
  checklist: string[];
};

const LVL_RANK: Record<string, number> = { "Débutant": 1, "Intermédiaire": 2, "Avancé": 3, "Courant": 4, "Langue maternelle": 5, "Non précisé": 0 };
const levelName = (r: number | null) => (r === null ? "non précisé" : r >= 8 ? "Doctorat" : r >= 1 ? `Bac+${r}` : r === 0 ? "BAC" : "avant le BAC");
const plural = (n: number, s: string) => `${n} ${s}${n > 1 ? "s" : ""}`;

function inCv(corpus: string, term: string) {
  const k = nz(term);
  if (!k) return false;
  if (corpus.includes(` ${k} `)) return true;
  // tolérance pluriel / racine simple : tous les mots significatifs présents
  const words = k.split(" ").filter((w) => w.length > 3);
  return words.length > 0 && words.every((w) => corpus.includes(` ${w.replace(/s$/, "")}`));
}

export function scoreLabel(s: number) {
  return s >= 80 ? "Très bonne correspondance" : s >= 60 ? "Bonne correspondance" : s >= 40 ? "Correspondance partielle" : "Faible correspondance";
}

export function compareWithCv(cv: CvData, f: OfferFields, now = new Date()): ScanComparison {
  const c = cvCorpus(cv);
  const corpus = ` ${nz([c.all, (cv.interets ?? []).join(" ")].join(" "))} `;
  const hard = f.hardSkills.map((s) => ({ label: s, ok: inCv(corpus, s) }));
  const soft = f.softSkills.map((s) => ({ label: s, ok: inCv(corpus, s) || inCv(corpus, s.split(" ")[0]) }));
  const langues = f.langues.map((l) => {
    const mine = cv.langues.find((x) => nz(x.nom) === nz(l.nom));
    const need = LVL_RANK[l.niveau] ?? 0;
    const have = mine ? LVL_RANK[mine.niveau] ?? 0 : 0;
    return { label: `${l.nom}${l.niveau !== "Non précisé" ? ` (${l.niveau})` : ""}`, ok: !!mine && have >= need, detail: mine ? `Ton niveau : ${mine.niveau}` : "Absente de ton CV" };
  });
  const myLevel = cvLevel(cv);
  const diplome = f.niveau !== null || f.diplome
    ? { label: f.diplome || levelName(f.niveau), ok: f.niveau === null ? true : myLevel !== null && myLevel >= f.niveau, detail: `Ton niveau : ${levelName(myLevel)}` }
    : null;
  const years = experienceYears(cv, now);
  const experience = f.experienceAns !== null
    ? { label: `${plural(f.experienceAns, "an")} d'expérience`, ok: years >= f.experienceAns, detail: `Ton CV : ${String(years).replace(".", ",")} an${years >= 2 ? "s" : ""}` }
    : null;

  // Score pondéré : compétences techniques 45, diplôme 15, expérience 20, langues 10, savoir-être 10.
  const part = (items: Item[]) => (items.length ? items.filter((i) => i.ok).length / items.length : null);
  const parts: [number | null, number][] = [
    [part(hard), 45],
    [diplome ? (diplome.ok ? 1 : 0.3) : null, 15],
    [experience ? (experience.ok ? 1 : Math.min(0.9, years / Math.max(1, f.experienceAns ?? 1))) : null, 20],
    [part(langues), 10],
    [part(soft), 10],
  ];
  const used = parts.filter(([v]) => v !== null) as [number, number][];
  const totalW = used.reduce((a, [, w]) => a + w, 0);
  const score = totalW ? Math.round((used.reduce((a, [v, w]) => a + v * w, 0) / totalW) * 100) : 0;

  const poste = f.poste || cv.posteVise || "ce poste";
  const missingHard = hard.filter((h) => !h.ok).map((h) => h.label);
  const okHard = hard.filter((h) => h.ok).map((h) => h.label);
  const lastExp = cv.experiences[0];
  const diplomeCv = cv.formations[0] ? formationTitle(cv.formations[0]) : "";
  const yrs = Math.floor(years);
  const atouts = (okHard.length ? okHard : f.hardSkills).slice(0, 3);
  const softTxt = soft.filter((s) => s.ok).map((s) => s.label.toLowerCase()).slice(0, 2);

  const profil = [
    `${cap(poste)}${yrs >= 1 ? ` avec ${plural(yrs, "an")} d'expérience` : ""}${atouts.length ? `${yrs >= 1 ? " en" : ", maîtrisant"} ${list(atouts)}` : ""}, je souhaite mettre mes compétences au service ${f.entreprise ? deStruct(f.entreprise) : "de votre structure"}${f.lieu ? ` à ${f.lieu.split(",")[0]}` : ""}.`,
    `${diplomeCv ? `Titulaire d'${article(diplomeCv)}, ` : ""}${softTxt.length ? `reconnu(e) pour ma ${softTxt.join(" et mon ")}, ` : ""}je maîtrise ${list(atouts.length ? atouts : ["les outils du métier"])} et je suis disponible pour un poste ${de(poste.toLowerCase())}${f.contrat ? ` (${f.contrat})` : ""}.`,
    `Professionnel(le) ${yrs >= 1 ? "expérimenté(e)" : "motivé(e)"} orienté(e) résultats, je recherche un poste ${de(poste.toLowerCase())} où mettre à profit ${list((okHard.length ? okHard : f.hardSkills).slice(0, 2)) || "mes compétences"}${f.langues.length ? ` et ma maîtrise ${f.langues.map((l) => langueDe(l.nom)).join(" et ")}` : ""}.`,
  ].map((s) => s.replace(/\s+/g, " ").trim());

  const puces = (missingHard.length ? missingHard : f.hardSkills).slice(0, 4).map((s) => `Utilisation de ${s} pour [tâche précise], permettant [résultat chiffré : délai réduit de X %, Y dossiers traités par mois…].`);
  if (f.softSkills[0]) puces.push(`Travail en équipe de [N] personnes : ${f.softSkills[0].toLowerCase()} démontrée lors de [projet / période].`);

  const lettreAccroche = `Madame, Monsieur,\n\n${f.reference ? `Suite à votre avis de recrutement (réf. ${f.reference}), ` : "Suite à votre offre d'emploi, "}je vous adresse ma candidature au poste ${de(poste)}${f.entreprise ? ` au sein de ${f.entreprise}` : ""}${f.lieu ? ` à ${f.lieu.split(",")[0]}` : ""}. ${diplomeCv ? `Titulaire d'${article(diplomeCv)}` : "Fort(e) de ma formation"}${yrs >= 1 ? ` et de ${plural(yrs, "an")} d'expérience${lastExp?.poste ? ` comme ${lastExp.poste.toLowerCase()}` : ""}` : ""}, je maîtrise ${list(atouts.length ? atouts : ["les compétences demandées"])}, des atouts directement utiles à vos missions.`;

  return {
    score, label: scoreLabel(score), hard, soft, langues, diplome, experience,
    suggestions: { profil, competences: missingHard, puces, lettreAccroche },
    checklist: f.documents.length ? f.documents : ["CV détaillé", "Lettre de motivation", "Copies des diplômes"],
  };
}

const de = (s: string) => (/^[aeiouyhéèêâîô]/i.test(s) ? `d'${s}` : `de ${s}`);
const deStruct = (s: string) => de(s);
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
function list(a: string[]) {
  if (a.length <= 1) return a[0] ?? "";
  return `${a.slice(0, -1).join(", ")} et ${a[a.length - 1]}`;
}
function article(d: string) {
  return /^(licence|maîtrise|maitrise)/i.test(d) ? `une ${d}` : `un ${d}`;
}
function langueDe(nom: string) {
  return /^[aeiouéè]/i.test(nom) ? `de l'${nom.toLowerCase()}` : `du ${nom.toLowerCase()}`;
}

/** Compétences du CV, pour l'ajout « en un clic » (sans doublon). */
export function mergeSkills(current: string, add: string[]) {
  const have = skillsList(current);
  const low = new Set(have.map((s) => nz(s)));
  const extra = add.filter((s) => !low.has(nz(s)));
  return { value: [...have, ...extra].join(", ").slice(0, 1000), added: extra };
}
