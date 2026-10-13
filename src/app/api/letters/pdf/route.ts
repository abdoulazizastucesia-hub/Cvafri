import { authed, body } from "@/lib/route";
import { letterSchema } from "@/lib/modules-validation";
import { renderLetterPdf, pdfResponse } from "@/lib/pdf/render";
import { takeQuota } from "@/lib/throttle";
import { jsonError } from "@/lib/api";
import { defaultLetterTitle } from "@/lib/templates/letters";

export const runtime = "nodejs";

/** PDF de l'état courant de l'éditeur (même non enregistré). */
export const POST = authed(async (user, req) => {
  if (!(await takeQuota(`pdf:${user.id}`, 30, 60_000)).ok) return jsonError("Trop d'exports, patiente une minute.", 429);
  const b = await body(req, letterSchema);
  if ("error" in b) return b.error;
  return pdfResponse(await renderLetterPdf(b.data.type, b.data.tone, b.data.data), b.data.title || defaultLetterTitle(b.data.type, b.data.data));
});
