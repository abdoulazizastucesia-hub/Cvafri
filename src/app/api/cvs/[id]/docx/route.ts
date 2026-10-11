import { requireFeature } from "@/lib/entitlements";
import { authed, type IdCtx } from "@/lib/route";
import { fromDbMode, getOwnedCv, toCvData } from "@/lib/cvs";
import { cvDocxName, docxResponse, renderCvDocx } from "@/lib/docx/render";
import { jsonError } from "@/lib/api";

export const runtime = "nodejs";

/** CV enregistré au format Word (.docx). */
export const GET = authed<IdCtx>(async (user, _req, { params }) => {
  const gate = await requireFeature(user.id, "word");
  if (gate) return gate;
  const cv = await getOwnedCv(user.id, params.id);
  if (!cv) return jsonError("CV introuvable.", 404);
  const data = toCvData(cv);
  return docxResponse(await renderCvDocx(data, fromDbMode(cv.mode)), cvDocxName(data));
});
