export type CvMode = "local" | "intl";

export type CvData = {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  photo: string; // data URL JPEG/PNG (mode Local uniquement)
  diplome: string;
  etablissement: string;
  specialite: string;
  periodeFormation: string;
  poste: string;
  entreprise: string;
  missions: string;
  periodeExperience: string;
  lieuExperience: string;
  competences: string;
  posteVise: string;
  nationalite: string;
  ville: string;
};

export const emptyCv: CvData = {
  nom: "",
  prenom: "",
  email: "",
  telephone: "",
  photo: "",
  diplome: "",
  etablissement: "",
  specialite: "",
  periodeFormation: "",
  poste: "",
  entreprise: "",
  missions: "",
  periodeExperience: "",
  lieuExperience: "",
  competences: "",
  posteVise: "",
  nationalite: "",
  ville: "",
};
