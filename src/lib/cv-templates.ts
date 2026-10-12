// Modèles de CV, polices et sections — module pur partagé (aperçu, PDF, Word, API, assistant).

export const TEMPLATE_IDS = ["moderne", "minimal", "classique", "elegant", "creatif", "executif"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export type TemplateInfo = {
  id: TemplateId;
  label: string;
  desc: string;
  /** Inclus dans l'offre Gratuite. */
  free: boolean;
  /** Mise en page : une colonne, ou barre latérale (sidebar) / deux colonnes. */
  layout: "single" | "sidebar" | "twocol";
  tags: string[];
};

export const TEMPLATES: TemplateInfo[] = [
  { id: "moderne", label: "Moderne", desc: "Bandeau coloré à bord courbe, photo et présentation en en-tête. Le modèle CVafri.", free: true, layout: "single", tags: ["Local", "Coloré"] },
  { id: "minimal", label: "Minimal ATS", desc: "Une colonne pure, sans bandeau : sécurité ATS maximale.", free: true, layout: "single", tags: ["International", "ATS"] },
  { id: "classique", label: "Classique", desc: "Une colonne, en-tête centré, filets fins. Sobre et universel.", free: false, layout: "single", tags: ["Sobre"] },
  { id: "elegant", label: "Élégant", desc: "Barre latérale colorée (photo, contact, compétences, langues), colonne principale à droite.", free: false, layout: "sidebar", tags: ["Barre latérale", "Photo"] },
  { id: "creatif", label: "Créatif", desc: "Deux colonnes avec frise chronologique pour les expériences.", free: false, layout: "twocol", tags: ["Frise", "Deux colonnes"] },
  { id: "executif", label: "Exécutif", desc: "Typographie forte, nom en grand, filets fins. Pour les profils confirmés.", free: false, layout: "single", tags: ["Cadres", "Typographie"] },
];

export const FREE_TEMPLATES: TemplateId[] = TEMPLATES.filter((t) => t.free).map((t) => t.id);
export const isTemplateId = (v: unknown): v is TemplateId => typeof v === "string" && (TEMPLATE_IDS as readonly string[]).includes(v);
export const templateInfo = (id: TemplateId) => TEMPLATES.find((t) => t.id === id)!;
export const isFreeTemplate = (id: TemplateId) => FREE_TEMPLATES.includes(id);

export const FONT_IDS = ["jakarta", "inter", "lora", "roboto"] as const;
export type FontId = (typeof FONT_IDS)[number];
/** css : variable CSS (next/font) ; pdf : famille enregistrée dans react-pdf ; docx : police Word la plus proche, installée partout. */
export const FONTS: Record<FontId, { label: string; css: string; pdf: string; docx: string; serif?: boolean }> = {
  jakarta: { label: "Plus Jakarta Sans", css: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif", pdf: "Jakarta", docx: "Calibri" },
  inter: { label: "Inter", css: "var(--font-inter), Inter, sans-serif", pdf: "Inter", docx: "Arial" },
  lora: { label: "Lora (serif)", css: "var(--font-lora), Lora, Georgia, serif", pdf: "Lora", docx: "Georgia", serif: true },
  roboto: { label: "Roboto", css: "var(--font-roboto), Roboto, sans-serif", pdf: "Roboto", docx: "Segoe UI" },
};
export const isFontId = (v: unknown): v is FontId => typeof v === "string" && (FONT_IDS as readonly string[]).includes(v);

/** Sections ordonnables / masquables (la présentation vit dans l'en-tête). */
export const SECTION_IDS = ["formations", "experiences", "competences", "langues", "interets", "infos"] as const;
export type SectionId = (typeof SECTION_IDS)[number];
export const SECTION_LABELS: Record<SectionId | "profil", string> = {
  profil: "Présentation",
  formations: "Formation",
  experiences: "Expériences professionnelles",
  competences: "Compétences clés",
  langues: "Langues",
  interets: "Centres d'intérêt",
  infos: "Infos personnelles",
};
export const DEFAULT_ORDER: SectionId[] = [...SECTION_IDS];
export const isSectionId = (v: unknown): v is SectionId => typeof v === "string" && (SECTION_IDS as readonly string[]).includes(v);
export type HideableId = SectionId | "profil";

export type CvLayout = { order: SectionId[]; hidden: HideableId[] };

/** Ordre complet et valide (sections inconnues retirées, manquantes ajoutées à la fin). */
export function normalizeOrder(v: unknown): SectionId[] {
  const seen = new Set<SectionId>();
  for (const x of Array.isArray(v) ? v : []) if (isSectionId(x)) seen.add(x);
  for (const x of DEFAULT_ORDER) seen.add(x);
  return [...seen];
}
export function normalizeHidden(v: unknown): HideableId[] {
  return Array.isArray(v) ? [...new Set(v.filter((x): x is HideableId => x === "profil" || isSectionId(x)))] : [];
}

/** Barre latérale des modèles Élégant / Créatif. */
export const SIDE_SECTIONS: SectionId[] = ["infos", "competences", "langues", "interets"];

export const INTERETS_SUGGERES = [
  "Lecture", "Sport", "Football", "Musique", "Bénévolat", "Voyages", "Technologie", "Entrepreneuriat",
  "Cuisine", "Photographie", "Danse", "Basketball", "Cinéma", "Jeux d'échecs", "Couture / mode", "Agriculture",
  "Engagement associatif", "Écriture", "Natation", "Informatique",
];
export const MAX_INTERETS = 8;
export const PROFIL_MIN = 300;
export const PROFIL_MAX = 600;
export const PROFIL_EXEMPLES = [
  "Comptable diplômée d'une Licence en Gestion, 4 ans d'expérience en cabinet et en entreprise à Ouagadougou. Rigoureuse et à l'aise avec Sage et Excel, je produis des états financiers fiables et j'ai réduit de 30 % les délais de clôture mensuelle. Je souhaite mettre mon expertise fiscale au service d'une structure en croissance.",
  "Jeune diplômé en informatique (Licence, ESATIC), passionné de développement web. Stage de 6 mois chez un opérateur télécom : création d'un tableau de bord utilisé par 40 agents. Autonome, curieux et à l'aise en équipe, je recherche un premier poste de développeur junior à Abidjan.",
];

/** Modèle par défaut selon le mode (International → Minimal ATS). */
export const defaultTemplateFor = (mode: "local" | "intl"): TemplateId => (mode === "intl" ? "minimal" : "moderne");
