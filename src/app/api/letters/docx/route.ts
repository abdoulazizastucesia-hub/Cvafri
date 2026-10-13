import { authed, body } from "@/lib/route";
import { letterSchema } from "@/lib/modules-validation";
import { letterDocx } from "@/lib/docx/render";
import { takeQuota } from "@/lib/throttle";
import { jsonError } from "@/lib/api";
import { requireFeature } from "@/lib/entitlements";

export const runtime = "nodejs";

/** Word de l'état courant de l'éditeur de lettre. */
export const POST = authed(async (user, req) => {
  const gate = await requireFeature(user.id, "word");
  if (gate) return gate;
  if (!(await takeQuota(`docx:${user.id}`, 30, 60_000)).ok) return jsonError("Trop d'exports, patiente une minute.", 429);
  const b = await body(req, letterSchema);
  if ("error" in b) return b.error;
  return letterDocx(b.data.type, b.data.tone, b.data.data);
});
