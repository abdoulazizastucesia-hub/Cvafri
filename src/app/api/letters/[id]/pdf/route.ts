import { prisma } from "@/lib/db";
import { authed, type IdCtx } from "@/lib/route";
import { renderLetterPdf, pdfResponse } from "@/lib/pdf/render";
import { jsonError } from "@/lib/api";

export const runtime = "nodejs";

export const GET = authed<IdCtx>(async (user, _req, { params }) => {
  const l = await prisma.letter.findFirst({ where: { id: params.id, userId: user.id } });
  if (!l) return jsonError("Lettre introuvable.", 404);
  return pdfResponse(await renderLetterPdf(l.type, l.tone, (l.data ?? {}) as Record<string, string>), l.title);
});
