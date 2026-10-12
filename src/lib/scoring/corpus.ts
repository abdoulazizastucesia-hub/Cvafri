import { formationTitle, isPartialDate, missionsList, skillsList, type CvData } from "@/components/cv/types";
import { normalize, stems } from "./text";

/** Textes du CV par zone, pour le matching. */
export function cvCorpus(cv: CvData) {
  const experiences = cv.experiences.map((e) => [e.poste, e.entreprise, e.missions].join("\n")).join("\n");
  const formations = cv.formations.map((f) => [formationTitle(f), f.specialite, f.etablissement].join(" ")).join("\n");
  const skills = [cv.competences, cv.langues.map((l) => l.nom).join(", ")].join(", ");
  const titles = [cv.posteVise, ...cv.experiences.map((e) => e.poste)].join("\n");
  const all = [cv.posteVise, cv.profil ?? "", experiences, formations, skills].join("\n");
  return {
    all, experiences, formations, skills, titles,
    stems: { all: stems(all), experiences: stems(experiences), titles: stems(titles), skills: stems(skills) },
  };
}

export function wordCount(cv: CvData) {
  const parts = [
    cv.prenom, cv.nom, cv.posteVise, cv.ville, cv.competences, cv.profil ?? "", (cv.interets ?? []).join(" "),
    ...cv.experiences.flatMap((e) => [e.poste, e.entreprise, e.lieu, e.missions]),
    ...cv.formations.flatMap((f) => [formationTitle(f), f.etablissement, f.specialite, f.mention, f.ville]),
    ...cv.langues.map((l) => `${l.nom} ${l.niveau}`),
  ];
  return parts.join(" ").split(/\s+/).filter(Boolean).length;
}

const toMonth = (v: string) => {
  const [y, m] = v.split("-").map(Number);
  return y * 12 + (m - 1);
};

/** Années d'expérience (périodes fusionnées si elles se chevauchent). */
export function experienceYears(cv: CvData, now = new Date()): number {
  const cur = now.getFullYear() * 12 + now.getMonth();
  const spans = cv.experiences
    .filter((e) => isPartialDate(e.debut))
    .map((e) => [toMonth(e.debut), e.enCours ? cur : isPartialDate(e.fin) ? toMonth(e.fin) : toMonth(e.debut) + 1] as [number, number])
    .filter(([a, b]) => b >= a)
    .sort((a, b) => a[0] - b[0]);
  let total = 0, end = -Infinity;
  for (const [a, b] of spans) {
    const start = Math.max(a, end);
    if (b > start) total += b - start;
    end = Math.max(end, b);
  }
  return Math.round((total / 12) * 10) / 10;
}

/** Niveau d'études (années après le BAC ; BAC = 0). */
export const NIVEAU_RANK: Record<string, number | null> = {
  "CEP/CEPE": -4, BEPC: -2, BAC: 0, "BTS/DUT": 2, Licence: 3, Master: 5, Doctorat: 8, Certification: null, Autre: null, "": null,
};

export function rankFromText(t: string): number | null {
  const n = normalize(t);
  if (/doctorat|phd|\bthese\b/.test(n)) return 8;
  const plus = /bac\s*\+\s*(\d)/.exec(n);
  if (plus) return Number(plus[1]);
  if (/\bmaster|mastere|ingenieur|\bdess\b|\bdea\b|\bmba\b/.test(n)) return 5;
  if (/licence|bachelor/.test(n)) return 3;
  if (/\bbts\b|\bdut\b|\bdeug\b|\bbtn\b/.test(n)) return 2;
  if (/\bbac\b|baccalaureat/.test(n)) return 0;
  if (/\bbepc\b/.test(n)) return -2;
  return null;
}

export function cvLevel(cv: CvData): number | null {
  let best: number | null = null;
  for (const f of cv.formations) {
    const r = NIVEAU_RANK[f.niveau] ?? rankFromText(f.diplome);
    const rr = r ?? rankFromText(f.diplome);
    if (rr !== null && (best === null || rr > best)) best = rr;
  }
  return best;
}

export const skillsCount = (cv: CvData) => skillsList(cv.competences).length;
export const missionsCount = (missions: string) => missionsList(missions).length;
