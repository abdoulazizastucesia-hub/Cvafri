import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, body, type IdCtx } from "@/lib/route";
import { letterSchema } from "@/lib/modules-validation";
import { checkLinks } from "@/lib/owned";
import { jsonError } from "@/lib/api";
import { defaultLetterTitle } from "@/lib/templates/letters";

export const GET = authed<IdCtx>(async (user, _req, { params }) => {
  const letter = await prisma.letter.findFirst({ where: { id: params.id, userId: user.id } });
  return letter ? NextResponse.json({ letter }) : jsonError("Lettre introuvable.", 404);
});

export const PUT = authed<IdCtx>(async (user, req, { params }) => {
  const b = await body(req, letterSchema);
  if ("error" in b) return b.error;
  const linkErr = await checkLinks(user.id, { cvId: b.data.cvId });
  if (linkErr) return jsonError(linkErr, 404);
  const { count } = await prisma.letter.updateMany({
    where: { id: params.id, userId: user.id },
    data: { type: b.data.type, tone: b.data.tone, title: b.data.title || defaultLetterTitle(b.data.type, b.data.data), data: b.data.data, cvId: b.data.cvId ?? null },
  });
  return count ? NextResponse.json({ ok: true }) : jsonError("Lettre introuvable.", 404);
});

export const DELETE = authed<IdCtx>(async (user, _req, { params }) => {
  const { count } = await prisma.letter.deleteMany({ where: { id: params.id, userId: user.id } });
  return count ? NextResponse.json({ ok: true }) : jsonError("Lettre introuvable.", 404);
});
