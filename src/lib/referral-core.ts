// Parrainage : règles pures (testables).
import { PLAN_RANK, type PlanId } from "./plans";

export const REFERRAL_REWARD_DAYS = 7;
export const REFERRAL_MAX_REWARDS = 10;
const DAY = 86_400_000;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans 0/O/1/I

/** Code lisible de 8 caractères (≈ 40 bits) ; l'unicité est garantie par la base. */
export function makeReferralCode(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < 8; i++) s += ALPHABET[bytes[i] % ALPHABET.length];
  return s;
}

export function normalizeReferralCode(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const c = v.trim().toUpperCase();
  return /^[A-HJ-NP-Z2-9]{8}$/.test(c) ? c : null;
}

/**
 * Bonus du parrain : +7 jours de Pro.
 * - Pro ou Premium actif : la date de fin est prolongée de 7 jours (l'offre est conservée).
 * - Gratuit ou Pass : passage en Pro jusqu'à max(maintenant, fin du Pass) + 7 jours.
 * - Admin ou plafond atteint : rien n'est accordé (la récompense est seulement tracée).
 */
export function computeReferralReward(
  r: { role: "USER" | "ADMIN"; plan: PlanId; expiresAt: Date | null; rewardsGranted: number },
  now = new Date(),
): { granted: false } | { granted: true; plan: PlanId; expiresAt: Date } {
  if (r.role === "ADMIN" || r.rewardsGranted >= REFERRAL_MAX_REWARDS) return { granted: false };
  const active = r.plan !== "FREE" && r.expiresAt && r.expiresAt > now;
  const base = active ? r.expiresAt! : now;
  const expiresAt = new Date(base.getTime() + REFERRAL_REWARD_DAYS * DAY);
  const plan: PlanId = active && PLAN_RANK[r.plan] >= PLAN_RANK.PRO ? r.plan : "PRO";
  return { granted: true, plan, expiresAt };
}
