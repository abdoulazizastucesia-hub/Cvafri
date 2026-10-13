import { requireFeature } from "@/lib/entitlements";
import { authed } from "@/lib/route";
import { cvSaveSchema, firstError } from "@/lib/validation";
import { cvDocxName, docxResponse, renderCvDocx } from "@/lib/docx/render";
import { takeQuota } from "@/lib/throttle";
import { jsonError, readJson } from "@/lib/api";

export const runtime = "nodejs";

/** Export Word de l'état courant du formulaire CV (même non enregistré). */
export const POST = authed(async (user, req) => {
  const gate = await requireFeature(user.id, "word");
  if (gate) return gate;
  if (!(await takeQuota(`docx:${user.id}`, 30, 60_000)).ok) return jsonError("Trop d'exports, patiente une minute.", 429);
  const parsed = cvSaveSchema.safeParse(await readJson(req));
  if (!parsed.success) return jsonError(firstError(parsed.error));
  return docxResponse(await renderCvDocx(parsed.data.data, parsed.data.mode), cvDocxName(parsed.data.data));
});
