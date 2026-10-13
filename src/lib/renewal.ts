import "server-only";
import { prisma } from "./db";
import { renewalReminder, type Renewal } from "./renewal-core";

export const renewHref = (r: Renewal) => `/tarifs?offre=${r.offerId}#offres`;
export const bannerKey = (r: Renewal) => `banner:${r.key}`;

/** Rappel de renouvellement courant (ou null) + état « masqué » de la bannière pour cette période. */
export async function renewalFor(userId: string, now = new Date()) {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { role: true, plan: true, planExpiresAt: true, notifRead: true } });
  if (!u) return null;
  const last = await prisma.payment.findFirst({ where: { userId, status: "SUCCEEDED", plan: u.plan }, orderBy: { createdAt: "desc" }, select: { offer: true } });
  const r = renewalReminder({ role: u.role === "ADMIN" ? "ADMIN" : "USER", plan: u.plan, planExpiresAt: u.planExpiresAt, lastOffer: last?.offer }, now);
  if (!r) return null;
  const read = Array.isArray(u.notifRead) ? (u.notifRead as string[]) : [];
  return { ...r, href: renewHref(r), bannerDismissed: read.includes(bannerKey(r)) };
}
