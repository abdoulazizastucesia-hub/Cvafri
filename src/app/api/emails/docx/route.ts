import { requireFeature } from "@/lib/entitlements";
import { authed, body } from "@/lib/route";
import { emailSchema } from "@/lib/modules-validation";
import { emailDocx } from "@/lib/docx/render";
import { takeQuota } from "@/lib/throttle";
import { jsonError } from "@/lib/api";

export const runtime = "nodejs";

/** Word de l'état courant de l'éditeur d'e-mail. */
export const POST = authed(async (user, req) => {
  const gate = await requireFeature(user.id, "word");
  if (gate) return gate;
  if (!(await takeQuota(`docx:${user.id}`, 30, 60_000)).ok) return jsonError("Trop d'exports, patiente une minute.", 429);
  const b = await body(req, emailSchema);
  if ("error" in b) return b.error;
  return emailDocx(b.data.type, b.data.tone, b.data.data);
});
