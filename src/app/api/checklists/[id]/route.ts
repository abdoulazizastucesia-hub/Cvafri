import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, body, type IdCtx } from "@/lib/route";
import { checklistSchema } from "@/lib/modules-validation";
import { checkLinks } from "@/lib/owned";
import { jsonError } from "@/lib/api";

export const PUT = authed<IdCtx>(async (user, req, { params }) => {
  const b = await body(req, checklistSchema);
  if ("error" in b) return b.error;
  const linkErr = await checkLinks(user.id, { applicationId: b.data.applicationId });
  if (linkErr) return jsonError(linkErr, 404);
  const clash = b.data.applicationId ? await prisma.checklist.findFirst({ where: { applicationId: b.data.applicationId, NOT: { id: params.id } }, select: { id: true } }) : null;
  if (clash) return jsonError("Cette candidature a déjà une checklist.", 409);
  const { count } = await prisma.checklist.updateMany({ where: { id: params.id, userId: user.id }, data: { title: b.data.title, items: b.data.items, applicationId: b.data.applicationId ?? null } });
  return count ? NextResponse.json({ ok: true }) : jsonError("Checklist introuvable.", 404);
});

export const DELETE = authed<IdCtx>(async (user, _req, { params }) => {
  const { count } = await prisma.checklist.deleteMany({ where: { id: params.id, userId: user.id } });
  return count ? NextResponse.json({ ok: true }) : jsonError("Checklist introuvable.", 404);
});
