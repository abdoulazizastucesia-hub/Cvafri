import { requireFeature } from "@/lib/entitlements";
import { prisma } from "@/lib/db";
import { authed, type IdCtx } from "@/lib/route";
import { emailDocx } from "@/lib/docx/render";
import { jsonError } from "@/lib/api";

export const runtime = "nodejs";

export const GET = authed<IdCtx>(async (user, _req, { params }) => {
  const gate = await requireFeature(user.id, "word");
  if (gate) return gate;
  const m = await prisma.emailDraft.findFirst({ where: { id: params.id, userId: user.id } });
  if (!m) return jsonError("E-mail introuvable.", 404);
  return emailDocx(m.type, m.tone, (m.data ?? {}) as Record<string, string>);
});
