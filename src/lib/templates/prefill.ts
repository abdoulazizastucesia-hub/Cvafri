import { formationTitle, skillsList, sortFormations, type CvData } from "@/components/cv/types";
import { experienceYearsLabel } from "./years";
import type { Fields } from "./common";

/** Champs pré-remplis depuis un CV (lettres et e-mails). */
export function prefillFromCv(cv: CvData): Fields {
  const exp = cv.experiences[0];
  const form = sortFormations(cv.formations)[0];
  const ville = cv.ville.trim();
  return {
    nom: [cv.prenom, cv.nom].filter((x) => x.trim()).join(" "),
    ville,
    lieu: ville.split(",")[0]?.trim() ?? "",
    telephone: cv.telephone,
    email: cv.email,
    poste: cv.posteVise,
    competences: skillsList(cv.competences).slice(0, 5).join(", "),
    diplome: form ? formationTitle(form) : "",
    experience: exp ? [exp.poste, exp.entreprise && `chez ${exp.entreprise}`, experienceYearsLabel(exp)].filter(Boolean).join(" ") : "",
    ecole: form?.etablissement ?? "",
    filiere: form?.specialite ?? "",
    niveau: form?.enCours ? form.niveau : "",
  };
}
