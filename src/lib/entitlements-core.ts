// Droits d'usage — logique pure (testée unitairement), sans accès base.
import { FREE_LIMITS, PLAN_RANK, type Feature, type PlanId } from "./plans";

export type PlanState = { plan: PlanId; planExpiresAt: Date | null; role?: "USER" | "ADMIN" };

/** Offre effectivement active : expirée -> FREE ; admin -> PREMIUM permanent. */
export function effectivePlan(u: PlanState, now = new Date()): { plan: PlanId; expiresAt: Date | null } {
  if (u.role === "ADMIN") return { plan: "PREMIUM", expiresAt: null };
  if (u.plan === "FREE") return { plan: "FREE", expiresAt: null };
  // Un plan payant sans date d'expiration n'est pas valide (sauf admin) : sécurité par défaut.
  if (!u.planExpiresAt || u.planExpiresAt.getTime() <= now.getTime()) return { plan: "FREE", expiresAt: null };
  return { plan: u.plan, expiresAt: u.planExpiresAt };
}

export const isPaid = (plan: PlanId) => plan !== "FREE";

export type Usage = { cvs: number; letters: number; scoresThisMonth: number };

/** Le compte peut-il utiliser / créer `feature` ? (usage = compteurs actuels) */
export function can(plan: PlanId, feature: Feature, usage?: Partial<Usage>): boolean {
  if (feature === "scanner") return plan === "PREMIUM";
  if (isPaid(plan)) return true;
  switch (feature) {
    case "cv":
      return (usage?.cvs ?? 0) < FREE_LIMITS.cvs;
    case "letter":
      return (usage?.letters ?? 0) < FREE_LIMITS.letters;
    case "score":
      return (usage?.scoresThisMonth ?? 0) < FREE_LIMITS.scoresPerMonth;
    default:
      return false; // word, color, email, tracker, checklist, adapter : payants
  }
}

/** Début du mois civil courant (UTC) — fenêtre du quota de scores. */
export function monthStart(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

/**
 * Nouvelle période après un paiement confirmé.
 * - même offre déjà active -> on prolonge depuis l'expiration actuelle ;
 * - sinon (montée en gamme ou compte gratuit/expiré) -> démarre maintenant.
 */
export function nextPeriod(current: { plan: PlanId; expiresAt: Date | null }, bought: PlanId, end: (from: Date) => Date, now = new Date()) {
  const start = current.plan === bought && current.expiresAt && current.expiresAt > now ? current.expiresAt : now;
  return { start, end: end(start) };
}

/** Achat refusé si une offre supérieure est déjà active (évite de perdre des jours). */
export function canBuy(current: PlanId, bought: PlanId) {
  return PLAN_RANK[bought] >= PLAN_RANK[current];
}
