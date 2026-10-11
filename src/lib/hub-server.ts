import "server-only";
import { listCvs, fromDbMode } from "./cvs";
import type { CvSummary } from "@/components/hub/CvList";

export async function cvSummaries(userId: string): Promise<CvSummary[]> {
  const rows = await listCvs(userId);
  return rows.map((r) => ({ id: r.id, title: r.title, mode: fromDbMode(r.mode), updatedAt: r.updatedAt.toISOString() }));
}
