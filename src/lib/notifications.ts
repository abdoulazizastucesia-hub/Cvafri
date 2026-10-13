import "server-only";
import { prisma } from "./db";
import { dateToDay } from "./modules-validation";
import { buildNotifications, mergeRead, RECENT_DAYS } from "./notifications-core";
import { renewalFor } from "./renewal";

const todayUtc = () => new Date().toISOString().slice(0, 10);

export async function listNotifications(userId: string) {
  const since = new Date(Date.now() - (RECENT_DAYS + 1) * 86_400_000);
  const [user, applications, cvs, letters, reports, renewal] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { notifRead: true } }),
    prisma.application.findMany({ where: { userId, followUpAt: { not: null }, status: { in: ["ENVOYEE", "ENTRETIEN"] } }, select: { id: true, company: true, position: true, status: true, followUpAt: true }, take: 50 }),
    prisma.cv.findMany({ where: { userId, createdAt: { gte: since } }, orderBy: { createdAt: "desc" }, take: 3, select: { id: true, title: true, createdAt: true } }),
    prisma.letter.findMany({ where: { userId, createdAt: { gte: since } }, orderBy: { createdAt: "desc" }, take: 3, select: { id: true, title: true, createdAt: true } }),
    prisma.scoreReport.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 30, select: { id: true, cvId: true, cvTitle: true, atsScore: true, result: true, createdAt: true } }),
    renewalFor(userId),
  ]);
  const items = buildNotifications({
    today: todayUtc(),
    applications: applications.map((a) => ({ ...a, followUpAt: dateToDay(a.followUpAt) })),
    cvs: cvs.map((c) => ({ ...c, createdAt: c.createdAt.toISOString() })),
    letters: letters.map((l) => ({ ...l, createdAt: l.createdAt.toISOString() })),
    reports: reports.map((r) => {
      const imp = (r.result as { ats?: { improvements?: unknown } } | null)?.ats?.improvements;
      return { id: r.id, cvId: r.cvId, cvTitle: r.cvTitle, atsScore: r.atsScore, createdAt: r.createdAt.toISOString(), tip: Array.isArray(imp) && typeof imp[0] === "string" ? imp[0] : null };
    }),
    renewal: renewal ? { key: renewal.key, title: renewal.title, body: renewal.body, href: renewal.href, date: renewal.expiresAt, urgent: renewal.stage !== "j3" } : null,
    read: Array.isArray(user?.notifRead) ? (user!.notifRead as string[]) : [],
  });
  return { items, unread: items.filter((n) => !n.read).length };
}

export async function markNotificationsRead(userId: string, keys: string[]) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { notifRead: true } });
  await prisma.user.update({ where: { id: userId }, data: { notifRead: mergeRead(user?.notifRead, keys) } });
}
