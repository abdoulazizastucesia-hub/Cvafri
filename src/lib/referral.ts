import "server-only";
import { randomBytes } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { computeReferralReward, makeReferralCode, normalizeReferralCode, REFERRAL_MAX_REWARDS, REFERRAL_REWARD_DAYS } from "./referral-core";
import { isTestOffer } from "./admin-core";

export const REF_COOKIE = "cvafri_ref";

/** Code de parrainage de l'utilisateur (créé à la première demande). */
export async function ensureReferralCode(userId: string): Promise<string> {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { referralCode: true } });
  if (u?.referralCode) return u.referralCode;
  for (let i = 0; i < 6; i++) {
    const code = makeReferralCode(randomBytes(8));
    try {
      const r = await prisma.user.updateMany({ where: { id: userId, referralCode: null }, data: { referralCode: code } });
      if (r.count) return code;
      const again = await prisma.user.findUnique({ where: { id: userId }, select: { referralCode: true } });
      if (again?.referralCode) return again.referralCode;
    } catch {
      /* collision de code : on réessaie */
    }
  }
  throw new Error("code de parrainage indisponible");
}

/** Parrain correspondant à un code (null si code invalide/inconnu). */
export async function referrerIdForCode(code: unknown): Promise<string | null> {
  const c = normalizeReferralCode(code);
  if (!c) return null;
  const u = await prisma.user.findUnique({ where: { referralCode: c }, select: { id: true } });
  return u?.id ?? null;
}

/**
 * À appeler DANS la transaction d'activation d'un paiement (après la transition vers SUCCEEDED).
 * Une seule récompense par filleul (contrainte unique) → idempotent même si le webhook est rejoué.
 */
export async function rewardReferrerInTx(tx: Prisma.TransactionClient, refereeId: string, paymentId: string, offer: string, now = new Date()) {
  if (isTestOffer(offer)) return null;
  const referee = await tx.user.findUnique({ where: { id: refereeId }, select: { referredById: true, role: true } });
  const referrerId = referee?.referredById;
  if (!referrerId || referrerId === refereeId || referee.role === "ADMIN") return null;
  if (await tx.referralReward.findUnique({ where: { refereeId }, select: { id: true } })) return null;
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${"plan:" + referrerId}))::text AS l`;
  const r = await tx.user.findUnique({ where: { id: referrerId }, select: { role: true, plan: true, planExpiresAt: true } });
  if (!r) return null;
  const rewardsGranted = await tx.referralReward.count({ where: { referrerId, granted: true } });
  const res = computeReferralReward({ role: r.role === "ADMIN" ? "ADMIN" : "USER", plan: r.plan, expiresAt: r.planExpiresAt, rewardsGranted }, now);
  await tx.referralReward.create({ data: { referrerId, refereeId, paymentId, days: res.granted ? REFERRAL_REWARD_DAYS : 0, granted: res.granted } });
  if (res.granted) await tx.user.update({ where: { id: referrerId }, data: { plan: res.plan, planExpiresAt: res.expiresAt } });
  return res;
}

export async function referralStats(userId: string) {
  const [code, referees, rewards] = await Promise.all([
    ensureReferralCode(userId),
    prisma.user.count({ where: { referredById: userId } }),
    prisma.referralReward.findMany({ where: { referrerId: userId }, orderBy: { createdAt: "desc" }, select: { days: true, granted: true, createdAt: true } }),
  ]);
  const granted = rewards.filter((r) => r.granted);
  return { code, referees, converted: rewards.length, rewardsGranted: granted.length, daysEarned: granted.reduce((s, r) => s + r.days, 0), max: REFERRAL_MAX_REWARDS, rewardDays: REFERRAL_REWARD_DAYS, recent: rewards.slice(0, 10).map((r) => ({ days: r.days, granted: r.granted, date: r.createdAt.toISOString() })) };
}
