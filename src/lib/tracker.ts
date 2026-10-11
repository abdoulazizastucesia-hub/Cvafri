// Constantes du tracker (partagées client/serveur).
export const STATUSES = [
  { id: "A_POSTULER", label: "À postuler", dot: "bg-[#A99BEA]", tone: "bg-primary-tile text-primary-deep" },
  { id: "ENVOYEE", label: "Envoyée", dot: "bg-primary", tone: "bg-primary-muted text-primary" },
  { id: "ENTRETIEN", label: "Entretien", dot: "bg-warning", tone: "bg-warning-bg text-warning-text" },
  { id: "OFFRE", label: "Offre", dot: "bg-success", tone: "bg-success-bg text-success-text" },
  { id: "REFUS", label: "Refus", dot: "bg-[#9A9CAB]", tone: "bg-[#F1F1F4] text-ink-secondary" },
] as const;
export type StatusId = (typeof STATUSES)[number]["id"];
export const statusOf = (id: string) => STATUSES.find((s) => s.id === id) ?? STATUSES[0];

export const todayDay = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** Relance à faire : date de relance atteinte et candidature encore active. */
export const isDue = (a: { followUpAt: string; status: string }) => !!a.followUpAt && a.followUpAt <= todayDay() && (a.status === "ENVOYEE" || a.status === "ENTRETIEN");

export const DEFAULT_CHECKLIST = [
  "CV à jour",
  "Lettre de motivation",
  "Copies des diplômes (légalisées)",
  "Extrait de casier judiciaire (moins de 3 mois)",
  "Certificat de nationalité",
  "Photos d'identité",
  "Attestations de travail / de stage",
  "Pièce d'identité (CNIB, passeport)",
];

export const CHECKLIST_PRESETS: { id: string; label: string; items: string[] }[] = [
  { id: "emploi", label: "Emploi (secteur privé)", items: DEFAULT_CHECKLIST },
  {
    id: "concours", label: "Concours de la fonction publique",
    items: ["Demande manuscrite timbrée", "Extrait d'acte de naissance", "Certificat de nationalité", "Extrait de casier judiciaire (moins de 3 mois)", "Certificat médical", "Copies légalisées des diplômes", "Photos d'identité", "Reçu des frais de concours", "Pièce d'identité (CNIB, passeport)"],
  },
  {
    id: "stage", label: "Stage",
    items: ["CV à jour", "Demande de stage", "Attestation d'inscription", "Relevés de notes", "Lettre de recommandation de l'école", "Convention de stage", "Pièce d'identité (CNIB, passeport)"],
  },
  {
    id: "international", label: "Candidature internationale / ONG",
    items: ["CV au format international (sans photo)", "Lettre de motivation", "Diplômes et équivalences", "Références professionnelles (2 à 3)", "Passeport valide", "Certificats de langue (TOEFL, IELTS, DELF…)", "Attestations de travail"],
  },
];
