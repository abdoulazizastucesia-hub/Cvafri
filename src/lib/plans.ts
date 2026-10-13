// Catalogue des offres CVafri — module pur (client + serveur).
export type PlanId = "FREE" | "PASS" | "PRO" | "PREMIUM";
export type OfferId = "pass-7j" | "pro-mensuel" | "pro-annuel" | "premium-mensuel" | "premium-annuel";

export type Offer = {
  id: OfferId;
  plan: Exclude<PlanId, "FREE">;
  amount: number; // FCFA (XOF)
  label: string;
  /** Durée de la période achetée. */
  duration: { days?: number; months?: number };
  recurringLabel: string;
};

export const OFFERS: Record<OfferId, Offer> = {
  "pass-7j": { id: "pass-7j", plan: "PASS", amount: 2000, label: "Pass Candidature (7 jours)", duration: { days: 7 }, recurringLabel: "paiement unique · 7 jours" },
  "pro-mensuel": { id: "pro-mensuel", plan: "PRO", amount: 3500, label: "CVafri Pro (1 mois)", duration: { months: 1 }, recurringLabel: "/ mois" },
  "premium-mensuel": { id: "premium-mensuel", plan: "PREMIUM", amount: 7500, label: "CVafri Premium (1 mois)", duration: { months: 1 }, recurringLabel: "/ mois" },
  // Annuel = 12 mensualités −30 % (arrondi à la centaine) : Pro 42 000 → 29 400, Premium 90 000 → 63 000.
  "pro-annuel": { id: "pro-annuel", plan: "PRO", amount: 29400, label: "CVafri Pro (1 an)", duration: { days: 365 }, recurringLabel: "/ an" },
  "premium-annuel": { id: "premium-annuel", plan: "PREMIUM", amount: 63000, label: "CVafri Premium (1 an)", duration: { days: 365 }, recurringLabel: "/ an" },
};

export const isOfferId = (v: unknown): v is OfferId => typeof v === "string" && Object.prototype.hasOwnProperty.call(OFFERS, v);

export const PLAN_LABEL: Record<PlanId, string> = { FREE: "Gratuit", PASS: "Pass Candidature", PRO: "Pro", PREMIUM: "Premium" };
export const PLAN_RANK: Record<PlanId, number> = { FREE: 0, PASS: 1, PRO: 2, PREMIUM: 3 };

export const ANNUAL_DISCOUNT_PERCENT = 30;
/** Détail de l'offre annuelle d'un plan (Pro/Premium) : total barré, montant payé, équivalent mensuel, remise. */
export function annualInfo(plan: "PRO" | "PREMIUM") {
  const monthly = OFFERS[plan === "PRO" ? "pro-mensuel" : "premium-mensuel"].amount;
  const amount = OFFERS[plan === "PRO" ? "pro-annuel" : "premium-annuel"].amount;
  const full = monthly * 12;
  return { full, amount, perMonth: Math.round(amount / 12), saving: full - amount, percent: Math.round((1 - amount / full) * 100) };
}
/** Économie de l'annuel Premium par rapport à 12 mensualités. */
export const PREMIUM_ANNUAL_SAVING = {
  amount: OFFERS["premium-mensuel"].amount * 12 - OFFERS["premium-annuel"].amount,
  percent: Math.round((1 - OFFERS["premium-annuel"].amount / (OFFERS["premium-mensuel"].amount * 12)) * 100),
};

export const formatFcfa = (n: number) => n.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ");

/** Fin de période : ajoute la durée de l'offre à `from`. */
export function addDuration(from: Date, d: Offer["duration"]): Date {
  const out = new Date(from.getTime());
  if (d.months) {
    const day = out.getUTCDate();
    out.setUTCMonth(out.getUTCMonth() + d.months);
    // 31 janv. + 1 mois -> dernier jour de février (pas début mars)
    if (out.getUTCDate() < day) out.setUTCDate(0);
  }
  if (d.days) out.setUTCDate(out.getUTCDate() + d.days);
  return out;
}

export const FREE_LIMITS = { cvs: 1, letters: 1, scoresPerMonth: 1 } as const;

export type Feature =
  | "cv" // création d'un CV au-delà de la limite
  | "letter"
  | "score"
  | "email"
  | "word"
  | "color"
  | "template"
  | "tracker"
  | "checklist"
  | "adapter"
  | "scanner"; // Premium uniquement

export const FEATURE_COPY: Record<Feature, { title: string; text: string }> = {
  cv: { title: "Ton CV gratuit est déjà créé", text: "L'offre Gratuite inclut 1 CV. Passe à Pro ou prends le Pass Candidature pour créer des CV illimités." },
  letter: { title: "Ta lettre gratuite est déjà utilisée", text: "L'offre Gratuite inclut 1 lettre de motivation. Débloque les lettres illimitées avec Pro ou le Pass Candidature." },
  score: { title: "Ton score ATS du mois est utilisé", text: "L'offre Gratuite inclut 1 analyse ATS (technique + matching) par mois. Passe à Pro pour des scores illimités." },
  email: { title: "Les mails de candidature sont inclus dans Pro", text: "Rédige des mails de candidature illimités avec Pro ou le Pass Candidature." },
  word: { title: "L'export Word est inclus dans Pro", text: "Ton export PDF reste gratuit. Pour télécharger en Word (.docx), passe à Pro ou prends le Pass Candidature." },
  color: { title: "Les couleurs personnalisées sont incluses dans Pro", text: "L'offre Gratuite utilise le violet CVafri. Choisis ta couleur avec Pro ou le Pass Candidature." },
  template: { title: "Ce modèle de CV est inclus dans Pro", text: "L'offre Gratuite inclut les modèles Moderne et Minimal ATS. Débloque Classique, Élégant, Créatif et Exécutif avec Pro ou le Pass Candidature." },
  tracker: { title: "Le tracker est inclus dans Pro", text: "Suis toutes tes candidatures avec Pro ou le Pass Candidature." },
  checklist: { title: "La checklist est incluse dans Pro", text: "Prépare tes dossiers avec la checklist, incluse dans Pro et le Pass Candidature." },
  adapter: { title: "Adapter ton CV est inclus dans Pro", text: "Adapte ton CV à chaque offre avec Pro ou le Pass Candidature." },
  scanner: { title: "Le Scanner d'offre est inclus dans Premium", text: "Photographie ou importe une offre : CVafri en extrait les infos clés et la compare à ton CV. Disponible avec Premium." },
};

/** Fiches tarifaires affichées (landing, /tarifs). */
export const PRICING_CARDS = [
  {
    plan: "FREE" as const,
    name: "Gratuit",
    desc: "Pour démarrer ta recherche.",
    features: ["1 CV", "Export PDF", "1 score ATS par mois (technique + matching)", "1 lettre de motivation"],
  },
  {
    plan: "PASS" as const,
    name: "Pass Candidature",
    desc: "Une candidature urgente ? Tout est débloqué pendant 7 jours.",
    features: ["Tout est débloqué pendant 7 jours", "CV, lettres, mails et scores illimités", "Export Word + couleurs personnalisées", "Paiement unique, sans renouvellement"],
  },
  {
    plan: "PRO" as const,
    name: "Pro",
    desc: "Pour candidater sérieusement.",
    features: ["CV, lettres, mails et scores illimités", "Export Word", "Couleurs personnalisées", "Tracker de candidatures", "Checklist dossier", "Adapter ton CV à une offre"],
  },
  {
    plan: "PREMIUM" as const,
    name: "Premium",
    desc: "Pour aller plus loin, en priorité.",
    features: ["Tout Pro", "Scanner d'offre (photo, PDF, texte)", "Futures fonctions IA (à venir)", "Support prioritaire"],
  },
];
