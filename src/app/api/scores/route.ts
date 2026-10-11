import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, body } from "@/lib/route";
import { scoreSchema } from "@/lib/modules-validation";
import { fromDbMode, getOwnedCv, toCvData } from "@/lib/cvs";
import { analyze } from "@/lib/scoring";
import { jsonError } from "@/lib/api";
import { listReports } from "@/lib/applications";
import { requireFeature, withQuota } from "@/lib/entitlements";

export const GET = authed(async (user) => NextResponse.json({ reports: await listReports(user.id) }));

/** Analyse ATS + matching d'un CV, enregistrée dans l'historique. */
export const POST = authed(async (user, req) => {
  const b = await body(req, scoreSchema);
  if ("error" in b) return b.error;
  const cv = await getOwnedCv(user.id, b.data.cvId);
  if (!cv) return jsonError("CV introuvable.", 404);
  const gate = await requireFeature(user.id, "score");
  if (gate) return gate;
  const mode = fromDbMode(cv.mode);
  const result = analyze(toCvData(cv), mode, b.data.offerText, b.data.offerTitle);
  const count = await prisma.scoreReport.count({ where: { userId: user.id } });
  if (count >= 200) {
    const oldest = await prisma.scoreReport.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "asc" }, select: { id: true } });
    if (oldest) await prisma.scoreReport.delete({ where: { id: oldest.id } });
  }
  const r = await withQuota(user.id, "score", (db) => db.scoreReport.create({
    data: {
      userId: user.id, cvId: cv.id, cvTitle: cv.title, mode: cv.mode, offerTitle: b.data.offerTitle, offerText: b.data.offerText,
      atsScore: result.ats.score, matchScore: result.match?.score ?? null, result: JSON.parse(JSON.stringify(result)),
    },
    select: { id: true },
  }));
  if ("blocked" in r) return r.blocked;
  const report = r.value;
  return NextResponse.json({ report: { id: report.id }, result, mode }, { status: 201 });
});
