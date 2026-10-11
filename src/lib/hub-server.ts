import "server-only";
import { listCvs, fromDbMode } from "./cvs";
import { latestScoresByCv } from "./applications";
import type { CvSummary } from "@/components/hub/CvList";

export async function cvSummaries(userId: string): Promise<CvSummary[]> {
  const [rows, scores] = await Promise.all([listCvs(userId), latestScoresByCv(userId)]);
  return rows.map((r) => ({ id: r.id, title: r.title, mode: fromDbMode(r.mode), updatedAt: r.updatedAt.toISOString(), ats: scores.get(r.id)?.ats ?? null, match: scores.get(r.id)?.match ?? null }));
}
