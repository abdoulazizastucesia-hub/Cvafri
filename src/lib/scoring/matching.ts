import type { CvData } from "@/components/cv/types";
import { cvCorpus, cvLevel, experienceYears, rankFromText } from "./corpus";
import { extractKeywords, hasKeyword, type Keyword } from "./keywords";
import { GENERIC, normalize, stems } from "./text";

export type Criterion = { id: string; title: string; value: number; weight: number; detail: string };
export type MatchKeyword = { term: string; present: boolean; inExperience: boolean; kind: Keyword["kind"]; weight: number };
export type MatchResult = {
  score: number;
  label: string;
  present: string[];
  missing: string[];
  keywords: MatchKeyword[];
  criteria: Criterion[];
  improvements: string[];
  required: { level: number | null; years: number | null };
  candidate: { level: number | null; years: number };
};

const NUM: Record<string, number> = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10 };

/** Années d'expérience exigées (« 3 ans d'expérience », « deux (2) années d'expérience minimum »). */
export function requiredYears(offer: string): number | null {
  const n = normalize(offer).replace(/[()]/g, " ");
  const re = /(\d{1,2}|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)(?:\s+\d{1,2})?\s+(?:ans?|annees?)\s+(?:d\s+)?(?:\w+\s+){0,3}?experiences?/g;
  let best: number | null = null;
  for (const m of n.matchAll(re)) {
    const v = /^\d+$/.test(m[1]) ? Number(m[1]) : NUM[m[1]];
    if (v && v <= 30 && (best === null || v < best)) best = v;
  }
  return best;
}

/** Niveau d'études exigé (minimum cité dans l'offre). */
export function requiredLevel(offer: string): number | null {
  const n = normalize(offer);
  const found: number[] = [];
  for (const m of n.matchAll(/bac\s*\+\s*(\d)/g)) found.push(Number(m[1]));
  const rest = n.replace(/bac\s*\+\s*\d/g, " ");
  for (const [re, v] of [[/doctorat|phd/, 8], [/\bmaster|mastere|ingenieur|\bdess\b|\bmba\b/, 5], [/licence|bachelor/, 3], [/\bbts\b|\bdut\b/, 2], [/\bbac\b|baccalaureat/, 0]] as const) {
    if (re.test(rest)) found.push(v);
  }
  return found.length ? Math.min(...found) : null;
}

export function matchLabel(score: number) {
  return score >= 80 ? "Très bonne correspondance" : score >= 60 ? "Bonne correspondance" : score >= 40 ? "Correspondance partielle" : "Faible correspondance";
}

const levelName = (r: number | null) =>
  r === null ? "non précisé" : r >= 8 ? "Doctorat" : r >= 5 ? `Bac+${r} (Master)` : r >= 3 ? `Bac+${r} (Licence)` : r >= 1 ? `Bac+${r}` : r === 0 ? "BAC" : "avant le BAC";

/** Score de matching CV ↔ offre (0–100) avec explications en français. */
export function computeMatch(cv: CvData, offerText: string, offerTitle = "", now = new Date()): MatchResult {
  const corpus = cvCorpus(cv);
  const kws = extractKeywords(offerText);
  const keywords: MatchKeyword[] = kws.map((k) => ({
    term: k.term, kind: k.kind, weight: k.weight,
    present: hasKeyword(corpus.stems.all, k),
    inExperience: hasKeyword(corpus.stems.experiences, k),
  }));
  const totalW = kws.reduce((s, k) => s + k.weight, 0) || 1;
  const presentW = keywords.filter((k) => k.present).reduce((s, k) => s + k.weight, 0);
  const expW = keywords.filter((k) => k.inExperience).reduce((s, k) => s + k.weight, 0);

  // Alignement du titre
  const titleStems = stems(offerTitle || "").filter((s) => !GENERIC.has(s));
  const cvTitle = new Set(corpus.stems.titles);
  const titleCov = titleStems.length ? titleStems.filter((s) => cvTitle.has(s)).length / titleStems.length : null;

  // Niveau & expérience
  const reqLevel = requiredLevel(offerText);
  const candLevel = cvLevel(cv);
  const levelVal = reqLevel === null ? 1 : candLevel === null ? 0.3 : candLevel >= reqLevel ? 1 : reqLevel - candLevel <= 2 ? 0.5 : 0;
  const reqYears = requiredYears(offerText);
  const years = experienceYears(cv, now);
  const yearsVal = reqYears === null ? 1 : years >= reqYears ? 1 : years >= reqYears * 0.5 ? 0.5 : 0;

  const criteria: Criterion[] = [
    { id: "competences", title: "Compétences et mots-clés", weight: 50, value: kws.length ? presentW / totalW : 0,
      detail: kws.length ? `${keywords.filter((k) => k.present).length}/${kws.length} mots-clés de l'offre retrouvés dans ton CV.` : "Offre trop courte pour en extraire des mots-clés." },
    { id: "titre", title: "Alignement du poste", weight: 15, value: titleCov ?? (presentW / totalW),
      detail: titleCov === null ? "Titre de l'offre non renseigné : alignement estimé via les mots-clés." : titleCov >= 0.99 ? "Ton titre / tes postes correspondent à l'intitulé de l'offre." : `Ton titre reprend ${Math.round(titleCov * 100)} % des mots de l'intitulé « ${offerTitle} ».` },
    { id: "experience", title: "Mots-clés dans tes expériences", weight: 15, value: kws.length ? expW / totalW : 0,
      detail: `${keywords.filter((k) => k.inExperience).length} mot(s)-clé(s) apparaissent dans tes missions (pas seulement dans tes compétences).` },
    { id: "niveau", title: "Niveau d'études", weight: 10, value: levelVal,
      detail: reqLevel === null ? "Aucun niveau exigé détecté dans l'offre." : `Exigé : ${levelName(reqLevel)} — ton CV : ${levelName(candLevel)}.` },
    { id: "annees", title: "Années d'expérience", weight: 10, value: yearsVal,
      detail: reqYears === null ? "Aucune durée d'expérience exigée détectée." : `Exigé : ${reqYears} an(s) — ton CV : ${years.toLocaleString("fr-FR")} an(s).` },
  ];
  let score = Math.round(criteria.reduce((s, c) => s + c.weight * c.value, 0));
  // Pénalités pour écarts majeurs
  if (reqLevel !== null && candLevel !== null && reqLevel - candLevel > 2) score -= 10;
  if (reqYears !== null && years < reqYears * 0.3) score -= 5;
  score = Math.max(0, Math.min(100, score));

  const missingKw = keywords.filter((k) => !k.present);
  const improvements: string[] = [];
  if (missingKw.length) improvements.push(`Intègre (si tu les maîtrises) : ${missingKw.slice(0, 6).map((k) => k.term).join(", ")}.`);
  const onlySkills = keywords.filter((k) => k.present && !k.inExperience);
  if (onlySkills.length) improvements.push(`Illustre dans tes missions : ${onlySkills.slice(0, 4).map((k) => k.term).join(", ")}.`);
  if (titleCov !== null && titleCov < 0.5) improvements.push(`Adapte ton poste visé à l'intitulé de l'offre : « ${offerTitle} ».`);
  if (levelVal < 1 && reqLevel !== null) improvements.push(`Le niveau exigé est ${levelName(reqLevel)} : mets en avant diplômes, certifications ou formations en cours.`);
  if (yearsVal < 1 && reqYears !== null) improvements.push(`L'offre demande ${reqYears} an(s) d'expérience : valorise stages, missions et bénévolat avec leurs dates.`);

  return {
    score, label: matchLabel(score),
    present: keywords.filter((k) => k.present).map((k) => k.term),
    missing: missingKw.map((k) => k.term),
    keywords, criteria, improvements,
    required: { level: reqLevel, years: reqYears },
    candidate: { level: candLevel, years },
  };
}
