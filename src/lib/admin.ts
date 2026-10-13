import "server-only";
import { prisma } from "./db";
import { maskEmail, isTestOffer, revenueByMonth } from "./admin-core";
import { effectivePlan } from "./entitlements-core";
import { PLAN_LABEL, type PlanId } from "./plans";

const DAY = 86_400_000;

/** Statistiques du tableau de bord admin. Aucune adresse e-mail complète n'est renvoyée. */
export async function adminStats(now = new Date()) {
  const [total, d7, d30, paidUsers, payments, recentPayments, recentUsers, referrals, shares] = await Promise.all([
    prisma.user.count({ where: { role: "USER" } }),
    prisma.user.count({ where: { role: "USER", createdAt: { gte: new Date(now.getTime() - 7 * DAY) } } }),
    prisma.user.count({ where: { role: "USER", createdAt: { gte: new Date(now.getTime() - 30 * DAY) } } }),
    prisma.user.findMany({ where: { role: "USER", plan: { not: "FREE" }, planExpiresAt: { gt: now } }, select: { plan: true, planExpiresAt: true, role: true } }),
    prisma.payment.findMany({ where: { status: "SUCCEEDED" }, select: { offer: true, amount: true, status: true, createdAt: true } }),
    prisma.payment.findMany({ orderBy: { createdAt: "desc" }, take: 20, select: { id: true, offer: true, amount: true, currency: true, status: true, createdAt: true, user: { select: { email: true } } } }),
    prisma.user.findMany({ where: { role: "USER" }, orderBy: { createdAt: "desc" }, take: 15, select: { email: true, createdAt: true, plan: true, planExpiresAt: true, role: true, emailVerifiedAt: true } }),
    prisma.referralReward.count({ where: { granted: true } }),
    prisma.cvShare.count({ where: { revokedAt: null } }),
  ]);
  const active: Record<Exclude<PlanId, "FREE">, number> = { PASS: 0, PRO: 0, PREMIUM: 0 };
  for (const u of paidUsers) {
    const p = effectivePlan({ plan: u.plan, planExpiresAt: u.planExpiresAt, role: "USER" }, now).plan;
    if (p !== "FREE") active[p]++;
  }
  const months = revenueByMonth(payments);
  const real = payments.filter((p) => !isTestOffer(p.offer));
  return {
    users: { total, d7, d30 },
    active,
    revenue: { total: real.reduce((s, p) => s + p.amount, 0), count: real.length, months, testExcluded: payments.length - real.length },
    payments: recentPayments.map((p) => ({ id: p.id.slice(-6), offer: p.offer, test: isTestOffer(p.offer), amount: p.amount, currency: p.currency, status: p.status, date: p.createdAt.toISOString(), email: p.user ? maskEmail(p.user.email) : "compte supprimé" })),
    signups: recentUsers.map((u) => ({ email: maskEmail(u.email), date: u.createdAt.toISOString(), verified: !!u.emailVerifiedAt, plan: PLAN_LABEL[effectivePlan({ plan: u.plan, planExpiresAt: u.planExpiresAt, role: "USER" }, now).plan] })),
    referrals,
    shares,
  };
}
