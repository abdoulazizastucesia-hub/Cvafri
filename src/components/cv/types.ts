import { DEFAULT_CV_COLOR, normalizeColor } from "@/lib/cv-colors";
import { DEFAULT_ORDER, MAX_INTERETS, PROFIL_MAX, isFontId, isTemplateId, normalizeHidden, normalizeOrder, type FontId, type HideableId, type SectionId, type TemplateId } from "@/lib/cv-templates";
// Modèle de données du CV (v2 : entrées multiples) — module pur, partagé client/serveur.

export type CvMode = "local" | "intl";

/** Date partielle : "AAAA-MM" (mois/année) ou "AAAA-MM-JJ" (jour exact), "" si vide. */
export type PartialDate = string;

export type Experience = {
  id: string;
  poste: string;
  entreprise: string;
  lieu: string; // Ville, Pays
  debut: PartialDate;
  fin: PartialDate;
  enCours: boolean;
  missions: string; // une mission par ligne
};

export const NIVEAUX_FORMATION = [
  "CEP/CEPE",
  "BEPC",
  "BAC",
  "BTS/DUT",
  "Licence",
  "Master",
  "Doctorat",
  "Certification",
  "Autre",
] as const;
export type NiveauFormation = (typeof NIVEAUX_FORMATION)[number] | "";

export const SERIES_BAC = ["A", "A4", "B", "C", "D", "E", "F", "G", "G1", "G2", "S", "L", "ES", "Technique", "Professionnel"] as const;

export type Formation = {
  id: string;
  niveau: NiveauFormation;
  serie: string; // série du BAC (A4, C, D, G2…)
  diplome: string; // intitulé exact (ex. Licence en Gestion)
  etablissement: string;
  ville: string;
  specialite: string;
  mention: string;
  debut: PartialDate;
  fin: PartialDate;
  enCours: boolean;
};

export const NIVEAUX_LANGUE = ["Débutant", "Intermédiaire", "Avancé", "Courant", "Langue maternelle"] as const;
export type NiveauLangue = (typeof NIVEAUX_LANGUE)[number];
export const CECR = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type Cecr = (typeof CECR)[number] | "";
export const LANGUES_SUGGEREES = [
  "Français", "Anglais", "Mooré", "Dioula", "Wolof", "Bambara", "Arabe", "Espagnol", "Portugais", "Allemand",
  "Fulfuldé", "Haoussa", "Lingala", "Swahili", "Baoulé", "Éwé", "Fon", "Yoruba", "Sango", "Malgache", "Chinois",
];

export type Langue = { id: string; nom: string; niveau: NiveauLangue; cecr: Cecr };

export type CvData = {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  photo: string; // data URL JPEG/PNG (mode Local uniquement)
  experiences: Experience[];
  formations: Formation[];
  langues: Langue[];
  competences: string;
  posteVise: string;
  nationalite: string;
  ville: string;
  /** Étudiant / premier emploi : l'étape Expériences peut rester vide. */
  sansExperience: boolean;
  /** Couleur principale du CV (#RRGGBB), violet CVafri par défaut. */
  couleur: string;
  /** Présentation / profil professionnel (300-600 caractères conseillés). */
  profil: string;
  /** Centres d'intérêt (8 maximum). */
  interets: string[];
  /** Modèle de mise en page. */
  template: TemplateId;
  police: FontId;
  /** Ordre des sections et sections masquées. */
  ordre: SectionId[];
  masquees: HideableId[];
  /** Forme de la photo (mode Local). */
  photoForme: "rond" | "carre";
};

export const emptyCv: CvData = {
  nom: "",
  prenom: "",
  email: "",
  telephone: "",
  photo: "",
  experiences: [],
  formations: [],
  langues: [],
  competences: "",
  posteVise: "",
  nationalite: "",
  ville: "",
  sansExperience: false,
  couleur: DEFAULT_CV_COLOR,
  profil: "",
  interets: [],
  template: "moderne",
  police: "jakarta",
  ordre: [...DEFAULT_ORDER],
  masquees: [],
  photoForme: "rond",
};

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const newExperience = (): Experience => ({ id: uid(), poste: "", entreprise: "", lieu: "", debut: "", fin: "", enCours: false, missions: "" });
export const newFormation = (): Formation => ({ id: uid(), niveau: "", serie: "", diplome: "", etablissement: "", ville: "", specialite: "", mention: "", debut: "", fin: "", enCours: false });
export const newLangue = (nom = ""): Langue => ({ id: uid(), nom, niveau: "Intermédiaire", cecr: "" });

/* ------------------------------------------------------------------ */
/* Dates                                                               */
/* ------------------------------------------------------------------ */

export const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

export const isPartialDate = (v: string) => /^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/.test(v);

/** « mars 2022 » ou « 15 mars 2022 ». */
export function formatDate(v: PartialDate, short = false): string {
  if (!v || !isPartialDate(v)) return "";
  const [y, m, d] = v.split("-");
  const mois = (short ? MOIS_COURTS : MOIS)[Number(m) - 1];
  return d ? `${Number(d)} ${mois} ${y}` : `${mois} ${y}`;
}

export const A_CE_JOUR = "À ce jour";

/** « mars 2022 – À ce jour », « 2019 – 2022 »… (chaîne vide si rien n'est renseigné). */
export function formatPeriod(e: { debut: PartialDate; fin: PartialDate; enCours: boolean }, short = false): string {
  const a = formatDate(e.debut, short);
  const b = e.enCours ? A_CE_JOUR : formatDate(e.fin, short);
  if (a && b) return `${cap(a)} – ${b}`;
  if (a) return cap(a);
  if (b) return e.enCours ? b : cap(b);
  return "";
}

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** Valeur triable (AAAAMMJJ) ; « en cours » = +∞. */
export function sortKey(e: { debut: PartialDate; fin: PartialDate; enCours: boolean }): number {
  if (e.enCours) return 99999999;
  const v = e.fin || e.debut;
  if (!v || !isPartialDate(v)) return 0;
  const [y, m, d] = v.split("-");
  return Number(y) * 10000 + Number(m) * 100 + Number(d ?? "0");
}

/** Formations les plus récentes en premier (aperçu + PDF). */
export function sortFormations(list: Formation[]): Formation[] {
  return [...list].sort((a, b) => sortKey(b) - sortKey(a));
}

export function formationTitle(f: Formation): string {
  if (f.diplome.trim()) return f.diplome.trim();
  if (f.niveau === "BAC") return f.serie ? `Baccalauréat série ${f.serie}` : "Baccalauréat";
  return f.niveau || "";
}

/** 1 à 5 points pour la barre de niveau. */
export function langueDots(l: Pick<Langue, "niveau" | "cecr">): number {
  if (l.cecr) return { A1: 1, A2: 2, B1: 3, B2: 3, C1: 4, C2: 5 }[l.cecr];
  const i = NIVEAUX_LANGUE.indexOf(l.niveau);
  return i < 0 ? 2 : i + 1;
}

export function langueLabel(l: Pick<Langue, "niveau" | "cecr">): string {
  return l.cecr ? `${l.niveau} (${l.cecr})` : l.niveau;
}

export const missionsList = (s: string) => s.split("\n").map((m) => m.replace(/^[\s•\-–*]+/, "").trim()).filter(Boolean);
export const skillsList = (s: string) => s.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);

/* ------------------------------------------------------------------ */
/* Migration des anciens CV (v1 : une seule expérience / formation)     */
/* ------------------------------------------------------------------ */

type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");

/** Interprète une période libre (« 2019 – 2022 », « 2022 – Présent », « mars 2021 - juin 2023 »). */
export function parseLegacyPeriod(p: string): { debut: string; fin: string; enCours: boolean } {
  const out = { debut: "", fin: "", enCours: false };
  if (!p.trim()) return out;
  const parts = p.split(/\s*[–—-]\s*|\s+à\s+|\s+au\s+/i).filter(Boolean);
  const one = (s: string): string => {
    const t = s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const y = /(19|20)\d{2}/.exec(t)?.[0];
    if (!y) return "";
    const mi = MOIS.findIndex((m) => t.includes(m.normalize("NFD").replace(/[\u0300-\u036f]/g, "").slice(0, 4)));
    const mm = /(\d{1,2})\/(19|20)\d{2}/.exec(t)?.[1];
    const month = mi >= 0 ? mi + 1 : mm ? Math.min(12, Math.max(1, Number(mm))) : 1;
    return `${y}-${String(month).padStart(2, "0")}`;
  };
  out.debut = one(parts[0] ?? "");
  const end = parts[1] ?? "";
  if (/pr[ée]sent|ce jour|aujourd|en cours|actuel/i.test(end) || /pr[ée]sent|ce jour|en cours/i.test(p) && !end) out.enCours = true;
  else out.fin = one(end);
  return out;
}

function guessNiveau(diplome: string): NiveauFormation {
  const d = diplome.toLowerCase();
  if (/doctorat|phd|th[èe]se/.test(d)) return "Doctorat";
  if (/master|mast[èe]re|dess|dea|ing[ée]nieur|bac\s*\+\s*5/.test(d)) return "Master";
  if (/licence|bachelor|bac\s*\+\s*3/.test(d)) return "Licence";
  if (/bts|dut|bac\s*\+\s*2|deug/.test(d)) return "BTS/DUT";
  if (/\bbac|baccalaur/.test(d)) return "BAC";
  if (/bepc/.test(d)) return "BEPC";
  if (/cepe?\b/.test(d)) return "CEP/CEPE";
  if (/certif/.test(d)) return "Certification";
  return d.trim() ? "Autre" : "";
}

const asDate = (v: unknown) => (typeof v === "string" && isPartialDate(v) ? v : "");

/** Convertit n'importe quelle forme stockée (v1 ou v2, partielle) vers CvData v2 (sans la photo). */
export function normalizeCvData(input: unknown): Omit<CvData, "photo"> & { photo?: string } {
  const r: Raw = input && typeof input === "object" ? (input as Raw) : {};
  const base = {
    nom: str(r.nom),
    prenom: str(r.prenom),
    email: str(r.email),
    telephone: str(r.telephone),
    photo: str(r.photo),
    competences: str(r.competences),
    posteVise: str(r.posteVise),
    nationalite: str(r.nationalite),
    ville: str(r.ville),
  };

  let experiences: Experience[] = Array.isArray(r.experiences)
    ? (r.experiences as Raw[]).filter((e) => e && typeof e === "object").map((e) => ({
        id: str(e.id) || uid(),
        poste: str(e.poste),
        entreprise: str(e.entreprise),
        lieu: str(e.lieu),
        debut: asDate(e.debut),
        fin: e.enCours ? "" : asDate(e.fin),
        enCours: e.enCours === true,
        missions: str(e.missions),
      }))
    : [];
  if (!Array.isArray(r.experiences) && (str(r.poste) || str(r.entreprise) || str(r.missions) || str(r.periodeExperience))) {
    experiences = [{ id: uid(), poste: str(r.poste), entreprise: str(r.entreprise), lieu: str(r.lieuExperience), missions: str(r.missions), ...parseLegacyPeriod(str(r.periodeExperience)) }];
  }

  let formations: Formation[] = Array.isArray(r.formations)
    ? (r.formations as Raw[]).filter((f) => f && typeof f === "object").map((f) => ({
        id: str(f.id) || uid(),
        niveau: (NIVEAUX_FORMATION as readonly string[]).includes(str(f.niveau)) ? (str(f.niveau) as NiveauFormation) : "",
        serie: str(f.serie),
        diplome: str(f.diplome),
        etablissement: str(f.etablissement),
        ville: str(f.ville),
        specialite: str(f.specialite),
        mention: str(f.mention),
        debut: asDate(f.debut),
        fin: f.enCours ? "" : asDate(f.fin),
        enCours: f.enCours === true,
      }))
    : [];
  if (!Array.isArray(r.formations) && (str(r.diplome) || str(r.etablissement) || str(r.specialite) || str(r.periodeFormation))) {
    formations = [{ id: uid(), niveau: guessNiveau(str(r.diplome)), serie: "", diplome: str(r.diplome), etablissement: str(r.etablissement), ville: "", specialite: str(r.specialite), mention: "", ...parseLegacyPeriod(str(r.periodeFormation)) }];
  }

  const langues: Langue[] = Array.isArray(r.langues)
    ? (r.langues as Raw[]).filter((l) => l && typeof l === "object").map((l) => ({
        id: str(l.id) || uid(),
        nom: str(l.nom),
        niveau: (NIVEAUX_LANGUE as readonly string[]).includes(str(l.niveau)) ? (str(l.niveau) as NiveauLangue) : "Intermédiaire",
        cecr: (CECR as readonly string[]).includes(str(l.cecr)) ? (str(l.cecr) as Cecr) : "",
      }))
    : [];

  const interets = Array.isArray(r.interets)
    ? (r.interets as unknown[]).map((x) => str(x).trim().replace(/\s+/g, " ").slice(0, 40)).filter((x, i, a) => x && a.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i).slice(0, MAX_INTERETS)
    : [];
  return {
    ...base, experiences, formations, langues, sansExperience: r.sansExperience === true && experiences.length === 0, couleur: normalizeColor(r.couleur),
    profil: str(r.profil).slice(0, PROFIL_MAX + 200),
    interets,
    // Les CV existants (sans modèle enregistré) restent en « Moderne ».
    template: isTemplateId(r.template) ? r.template : "moderne",
    police: isFontId(r.police) ? r.police : "jakarta",
    ordre: normalizeOrder(r.ordre),
    masquees: normalizeHidden(r.masquees),
    photoForme: r.photoForme === "carre" ? "carre" : "rond",
  };
}
