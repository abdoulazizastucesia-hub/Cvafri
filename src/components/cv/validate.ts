// Champs obligatoires du CV — module pur partagé par l'assistant (client) et l'API (Zod, serveur).
import { isPartialDate, skillsList, type CvData } from "./types";

/** Erreurs indexées par identifiant de champ (= id DOM dans l'assistant). */
export type CvErrors = Record<string, string>;

export const STEP_COUNT = 6;
export const MIN_SKILLS = 3;
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const REQUIS = "Champ obligatoire.";

const dateKey = (d: string) => (isPartialDate(d) ? d.length === 7 ? `${d}-01` : d : "");

function checkDates(e: CvErrors, prefix: string, x: { debut: string; fin: string; enCours: boolean }, labelDebut = "Indique la date de début.", labelFin = "Indique la date de fin ou coche « En cours ».") {
  if (!isPartialDate(x.debut)) e[`${prefix}-debut`] = labelDebut;
  if (!x.enCours && !isPartialDate(x.fin)) e[`${prefix}-fin`] = labelFin;
  if (!x.enCours && isPartialDate(x.debut) && isPartialDate(x.fin) && dateKey(x.fin).slice(0, 7) < dateKey(x.debut).slice(0, 7)) e[`${prefix}-fin`] = "La date de fin doit être après la date de début.";
}

/** Erreurs d'une étape (0 Identité, 1 Formation, 2 Expériences, 3 Compétences, 4 Langues & intérêts, 5 Profil (poste visé + présentation)). */
export function validateStep(step: number, d: CvData): CvErrors {
  const e: CvErrors = {};
  switch (step) {
    case 0:
      if (!d.nom.trim()) e.nom = "Indique ton nom.";
      if (!d.prenom.trim()) e.prenom = "Indique ton prénom.";
      if (!d.email.trim()) e.email = "Indique ton adresse e-mail.";
      else if (!EMAIL.test(d.email.trim())) e.email = "Adresse e-mail invalide (ex. : prenom.nom@exemple.com).";
      if (!d.telephone.trim()) e.telephone = "Indique ton numéro de téléphone.";
      else if (d.telephone.replace(/\D/g, "").length < 8) e.telephone = "Numéro trop court : 8 chiffres minimum (indicatif conseillé).";
      break;
    case 1:
      if (!d.formations.length) e.formations = "Ajoute au moins une formation.";
      d.formations.forEach((f, i) => {
        if (!f.niveau && !f.diplome.trim()) e[`form-${i}-niveau`] = "Choisis un niveau ou indique l'intitulé du diplôme.";
        if (!f.etablissement.trim()) e[`form-${i}-etablissement`] = "Indique l'établissement.";
        checkDates(e, `form-${i}`, f, "Indique la date de début.", "Indique la date d'obtention ou coche « En cours ».");
      });
      break;
    case 2:
      if (!d.experiences.length && !d.sansExperience) e.experiences = "Ajoute une expérience ou coche « Pas encore d'expérience ».";
      d.experiences.forEach((x, i) => {
        if (!x.poste.trim()) e[`exp-${i}-poste`] = "Indique l'intitulé du poste.";
        if (!x.entreprise.trim()) e[`exp-${i}-entreprise`] = "Indique l'entreprise ou l'organisation.";
        checkDates(e, `exp-${i}`, x);
      });
      break;
    case 3: {
      const n = skillsList(d.competences).length;
      if (n < MIN_SKILLS) e.competences = n === 0 ? `Ajoute au moins ${MIN_SKILLS} compétences, séparées par des virgules.` : `Encore ${MIN_SKILLS - n} compétence${MIN_SKILLS - n > 1 ? "s" : ""} : ${MIN_SKILLS} minimum, séparées par des virgules.`;
      break;
    }
    case 4:
      if (!d.langues.length) e.langues = "Ajoute au moins une langue avec son niveau.";
      d.langues.forEach((l, i) => {
        if (!l.nom.trim()) e[`lang-${i}-nom`] = "Indique la langue.";
        if (!l.niveau) e[`lang-${i}-niveau`] = "Choisis un niveau.";
      });
      break;
    case 5:
      if (!d.posteVise.trim()) e.posteVise = "Indique l'intitulé du poste visé.";
      break;
  }
  void REQUIS;
  return e;
}

/** Première étape incomplète (ou null si le CV est complet). */
export function firstInvalidStep(d: CvData, upTo = STEP_COUNT): { step: number; errors: CvErrors } | null {
  for (let s = 0; s < Math.min(upTo, STEP_COUNT); s++) {
    const errors = validateStep(s, d);
    if (Object.keys(errors).length) return { step: s, errors };
  }
  return null;
}

export const STEP_NAMES = ["Identité", "Formation", "Expériences", "Compétences", "Langues & intérêts", "Profil"];

/** Toutes les erreurs du CV (validation finale). */
export function validateCv(d: CvData): { step: number; field: string; message: string }[] {
  const out: { step: number; field: string; message: string }[] = [];
  for (let s = 0; s < STEP_COUNT; s++) for (const [field, message] of Object.entries(validateStep(s, d))) out.push({ step: s, field, message });
  return out;
}
