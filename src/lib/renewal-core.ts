// Rappels de renouvellement (sans e-mail) : calcul pur, testable.
import type { OfferId, PlanId } from "./plans";

export type RenewalStage = "j3" | "j1" | "expired";
export type Renewal = { stage: RenewalStage; key: string; plan: Exclude<PlanId, "FREE">; offerId: OfferId; expiresAt: string; daysLeft: number; title: string; body: string };

const DAY = 86_400_000;
/** Durée d'affichage du rappel après l'expiration. */
export const EXPIRED_REMINDER_DAYS = 7;
const NAME: Record<Exclude<PlanId, "FREE">, string> = { PASS: "Pass Candidature", PRO: "Pro", PREMIUM: "Premium" };

/** Offre à proposer : même offre et même rythme que le dernier achat (mensuel / annuel). */
export function renewalOffer(plan: Exclude<PlanId, "FREE">, lastOffer?: string | null): OfferId {
  if (plan === "PASS") return "pass-7j";
  const annual = !!lastOffer && lastOffer.endsWith("-annuel");
  return `${plan === "PRO" ? "pro" : "premium"}-${annual ? "annuel" : "mensuel"}` as OfferId;
}

/**
 * Rappel à afficher selon l'offre stockée en base (même expirée) : J-3, J-1, puis « expirée » pendant 7 jours.
 * La clé contient l'étape et la date d'échéance : un rappel masqué ne réapparaît pas pour la même période.
 */
export function renewalReminder(u: { role: "USER" | "ADMIN"; plan: PlanId; planExpiresAt: Date | null; lastOffer?: string | null }, now = new Date()): Renewal | null {
  if (u.role === "ADMIN" || u.plan === "FREE" || !u.planExpiresAt) return null;
  const plan = u.plan;
  const ms = u.planExpiresAt.getTime() - now.getTime();
  let stage: RenewalStage;
  if (ms <= 0) {
    if (-ms > EXPIRED_REMINDER_DAYS * DAY) return null;
    stage = "expired";
  } else if (ms <= 1 * DAY) stage = "j1";
  else if (ms <= 3 * DAY) stage = "j3";
  else return null;
  const daysLeft = Math.max(0, Math.ceil(ms / DAY));
  const day = u.planExpiresAt.toISOString().slice(0, 10);
  const date = u.planExpiresAt.toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });
  const name = NAME[plan];
  const title = stage === "expired" ? `Ton offre ${name} a expiré` : stage === "j1" ? `Ton offre ${name} expire demain` : `Ton offre ${name} expire dans ${daysLeft} jours`;
  const body = stage === "expired"
    ? "Ton compte est repassé en Gratuit. Tes documents sont conservés : renouvelle pour tout débloquer à nouveau."
    : `Fin le ${date}. Aucun renouvellement automatique : renouvelle pour ne rien perdre.`;
  return { stage, key: `renew-${stage}-${day}`, plan, offerId: renewalOffer(plan, u.lastOffer), expiresAt: u.planExpiresAt.toISOString(), daysLeft, title, body };
}
