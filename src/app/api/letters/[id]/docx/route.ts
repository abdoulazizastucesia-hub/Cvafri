import { prisma } from "@/lib/db";
import { authed, type IdCtx } from "@/lib/route";
import { letterDocx } from "@/lib/docx/render";
import { jsonError } from "@/lib/api";
import { requireFeature } from "@/lib/entitlements";

export const runtime = "nodejs";

export const GET = authed<IdCtx>(async (user, _req, { params }) => {
  const gate = await requireFeature(user.id, "word");
  if (gate) return gate;
  const l = await prisma.letter.findFirst({ where: { id: params.id, userId: user.id } });
  if (!l) return jsonError("Lettre introuvable.", 404);
  return letterDocx(l.type, l.tone, (l.data ?? {}) as Record<string, string>);
});
