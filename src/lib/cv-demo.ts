// Données de démonstration (vignettes de la galerie de modèles).
import { normalizeCvData, type CvData } from "@/components/cv/types";

const AVATAR = "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#C9B9A6"/><circle cx="50" cy="40" r="19" fill="#5B3A29"/><path d="M14 100c4-24 20-34 36-34s32 10 36 34z" fill="#2F3B66"/></svg>`,
);

export const DEMO_CV: CvData = {
  ...normalizeCvData({
    prenom: "Awa", nom: "Ouédraogo", email: "awa.ouedraogo@exemple.bf", telephone: "+226 70 12 34 56", ville: "Ouagadougou", nationalite: "Burkinabè",
    posteVise: "Comptable confirmée",
    profil: "Comptable confirmée, 6 ans d'expérience en cabinet et en entreprise. Maîtrise du SYSCOHADA révisé, de la fiscalité et de Sage. J'ai réduit de 40 % les délais de clôture mensuelle chez Sonabel.",
    formations: [
      { id: "f1", niveau: "Master", diplome: "Master Comptabilité, Contrôle, Audit", etablissement: "Université Joseph Ki-Zerbo", ville: "Ouagadougou", specialite: "", mention: "Bien", debut: "2016-10", fin: "2018-07", enCours: false },
    ],
    experiences: [
      { id: "e1", poste: "Comptable principale", entreprise: "Sonabel", lieu: "Ouagadougou", debut: "2021-03", fin: "", enCours: true, missions: "Comptabilité générale et analytique (SYSCOHADA)\nClôtures mensuelles réduites de 10 à 6 jours\nEncadrement de 3 aides-comptables" },
      { id: "e2", poste: "Assistante comptable", entreprise: "Cabinet Fidexpert", lieu: "Ouagadougou", debut: "2018-09", fin: "2021-02", enCours: false, missions: "Déclarations TVA et IUTS pour 25 clients\nRapprochements bancaires mensuels" },
    ],
    competences: "SYSCOHADA, Sage Saari, Excel avancé, Fiscalité, Audit interne, Paie",
    langues: [{ id: "l1", nom: "Français", niveau: "Courant", cecr: "C1" }, { id: "l2", nom: "Mooré", niveau: "Langue maternelle", cecr: "" }, { id: "l3", nom: "Anglais", niveau: "Intermédiaire", cecr: "B1" }],
    interets: ["Lecture", "Bénévolat", "Football", "Cuisine"],
  }),
  photo: AVATAR,
};
