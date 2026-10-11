import "server-only";
import { listCvs, fromDbMode } from "./cvs";
import { prisma } from "./db";
import { normalizeColor } from "./cv-colors";
import { latestScoresByCv } from "./applications";
import type { CvSummary } from "@/components/hub/CvList";

export async function cvSummaries(userId: string): Promise<CvSummary[]> {
  const [rows, scores, colors] = await Promise.all([
    listCvs(userId),
    latestScoresByCv(userId),
    prisma.$queryRaw<{ id: string; c: string | null }[]>`SELECT id, data->>'couleur' AS c FROM "Cv" WHERE "userId" = ${userId}`,
  ]);
  const color = new Map(colors.map((x) => [x.id, normalizeColor(x.c)]));
  return rows.map((r) => ({ id: r.id, title: r.title, mode: fromDbMode(r.mode), updatedAt: r.updatedAt.toISOString(), ats: scores.get(r.id)?.ats ?? null, match: scores.get(r.id)?.match ?? null, couleur: color.get(r.id) ?? normalizeColor(null) }));
}
