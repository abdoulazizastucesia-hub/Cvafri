import "server-only";
import { prisma } from "./db";
import { dateToDay } from "./modules-validation";

export type AppItem = {
  id: string; company: string; position: string; link: string; status: string; rank: number;
  appliedAt: string; followUpAt: string; notes: string; cvId: string | null; letterId: string | null;
  checklist: { id: string; done: number; total: number } | null; updatedAt: string;
};

type Item = { done?: boolean };
const progress = (items: unknown) => {
  const xs = Array.isArray(items) ? (items as Item[]) : [];
  return { done: xs.filter((i) => i?.done).length, total: xs.length };
};

export async function listApplications(userId: string): Promise<AppItem[]> {
  const rows = await prisma.application.findMany({ where: { userId }, orderBy: [{ status: "asc" }, { rank: "asc" }], include: { checklist: { select: { id: true, items: true } } } });
  return rows.map((r) => ({
    id: r.id, company: r.company, position: r.position, link: r.link, status: r.status, rank: r.rank,
    appliedAt: dateToDay(r.appliedAt), followUpAt: dateToDay(r.followUpAt), notes: r.notes, cvId: r.cvId, letterId: r.letterId,
    checklist: r.checklist ? { id: r.checklist.id, ...progress(r.checklist.items) } : null, updatedAt: r.updatedAt.toISOString(),
  }));
}

export type ChecklistItem = { id: string; label: string; done: boolean };
export type ChecklistRow = { id: string; title: string; items: ChecklistItem[]; applicationId: string | null; application: { company: string; position: string } | null; updatedAt: string };

export async function listChecklists(userId: string): Promise<ChecklistRow[]> {
  const rows = await prisma.checklist.findMany({ where: { userId }, orderBy: { updatedAt: "desc" }, include: { application: { select: { company: true, position: true } } } });
  return rows.map((r) => ({ id: r.id, title: r.title, items: (Array.isArray(r.items) ? r.items : []) as ChecklistItem[], applicationId: r.applicationId, application: r.application, updatedAt: r.updatedAt.toISOString() }));
}

export type ReportRow = { id: string; cvId: string | null; cvTitle: string; offerTitle: string; atsScore: number; matchScore: number | null; createdAt: string };

export async function listReports(userId: string, take = 30): Promise<ReportRow[]> {
  const rows = await prisma.scoreReport.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take, select: { id: true, cvId: true, cvTitle: true, offerTitle: true, atsScore: true, matchScore: true, createdAt: true } });
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}

const ACTIVE = ["ENVOYEE", "ENTRETIEN"] as const;

/** Statistiques réelles du dashboard. */
export async function hubStats(userId: string) {
  const today = new Date();
  today.setUTCHours(23, 59, 59, 999);
  const [cvs, letters, emails, applications, relances, checklists, lastReport, upcoming] = await Promise.all([
    prisma.cv.count({ where: { userId } }),
    prisma.letter.count({ where: { userId } }),
    prisma.emailDraft.count({ where: { userId } }),
    prisma.application.count({ where: { userId } }),
    prisma.application.count({ where: { userId, status: { in: [...ACTIVE] }, followUpAt: { lte: today } } }),
    listChecklists(userId),
    prisma.scoreReport.findFirst({ where: { userId }, orderBy: { createdAt: "desc" }, select: { atsScore: true, matchScore: true, offerTitle: true, cvTitle: true, id: true } }),
    prisma.application.findMany({ where: { userId }, orderBy: { updatedAt: "desc" }, take: 4, select: { id: true, company: true, position: true, status: true, followUpAt: true, appliedAt: true } }),
  ]);
  const items = checklists.flatMap((c) => c.items);
  return {
    cvs, letters, emails, applications, relances,
    checklistProgress: items.length ? Math.round((items.filter((i) => i.done).length / items.length) * 100) : null,
    lastReport,
    recentApplications: upcoming.map((a) => ({ ...a, followUpAt: dateToDay(a.followUpAt), appliedAt: dateToDay(a.appliedAt), due: !!a.followUpAt && a.followUpAt <= today && (ACTIVE as readonly string[]).includes(a.status) })),
  };
}
export type HubStats = Awaited<ReturnType<typeof hubStats>>;

/** Derniers scores par CV (pour « Mes CV »). */
export async function latestScoresByCv(userId: string) {
  const rows = await prisma.scoreReport.findMany({ where: { userId, cvId: { not: null } }, orderBy: { createdAt: "desc" }, select: { cvId: true, atsScore: true, matchScore: true } });
  const map = new Map<string, { ats: number; match: number | null }>();
  for (const r of rows) if (r.cvId && !map.has(r.cvId)) map.set(r.cvId, { ats: r.atsScore, match: r.matchScore });
  return map;
}
