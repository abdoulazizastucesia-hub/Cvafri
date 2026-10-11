import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, body, type IdCtx } from "@/lib/route";
import { emailSchema } from "@/lib/modules-validation";
import { jsonError } from "@/lib/api";
import { defaultEmailTitle } from "@/lib/templates/emails";

export const GET = authed<IdCtx>(async (user, _req, { params }) => {
  const email = await prisma.emailDraft.findFirst({ where: { id: params.id, userId: user.id } });
  return email ? NextResponse.json({ email }) : jsonError("E-mail introuvable.", 404);
});

export const PUT = authed<IdCtx>(async (user, req, { params }) => {
  const b = await body(req, emailSchema);
  if ("error" in b) return b.error;
  const { count } = await prisma.emailDraft.updateMany({
    where: { id: params.id, userId: user.id },
    data: { type: b.data.type, tone: b.data.tone, title: b.data.title || defaultEmailTitle(b.data.type, b.data.data), data: b.data.data },
  });
  return count ? NextResponse.json({ ok: true }) : jsonError("E-mail introuvable.", 404);
});

export const DELETE = authed<IdCtx>(async (user, _req, { params }) => {
  const { count } = await prisma.emailDraft.deleteMany({ where: { id: params.id, userId: user.id } });
  return count ? NextResponse.json({ ok: true }) : jsonError("E-mail introuvable.", 404);
});
