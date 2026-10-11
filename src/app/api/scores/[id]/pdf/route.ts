import { prisma } from "@/lib/db";
import { authed, type IdCtx } from "@/lib/route";
import { renderReportPdf, pdfResponse } from "@/lib/pdf/render";
import { jsonError } from "@/lib/api";
import type { Analysis } from "@/lib/scoring";

export const runtime = "nodejs";

export const GET = authed<IdCtx>(async (user, _req, { params }) => {
  const r = await prisma.scoreReport.findFirst({ where: { id: params.id, userId: user.id } });
  if (!r) return jsonError("Rapport introuvable.", 404);
  const buf = await renderReportPdf({ analysis: r.result as unknown as Analysis, cvTitle: r.cvTitle, offerTitle: r.offerTitle, mode: r.mode === "INTERNATIONAL" ? "intl" : "local", createdAt: r.createdAt });
  return pdfResponse(buf, `Rapport ATS ${r.cvTitle}`);
});
