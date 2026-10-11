import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, body, type IdCtx } from "@/lib/route";
import { applicationSchema, dayToDate, moveSchema } from "@/lib/modules-validation";
import { checkLinks } from "@/lib/owned";
import { jsonError } from "@/lib/api";

export const PUT = authed<IdCtx>(async (user, req, { params }) => {
  const b = await body(req, applicationSchema);
  if ("error" in b) return b.error;
  const linkErr = await checkLinks(user.id, { cvId: b.data.cvId, letterId: b.data.letterId });
  if (linkErr) return jsonError(linkErr, 404);
  const { count } = await prisma.application.updateMany({
    where: { id: params.id, userId: user.id },
    data: {
      company: b.data.company, position: b.data.position, link: b.data.link, status: b.data.status,
      appliedAt: dayToDate(b.data.appliedAt), followUpAt: dayToDate(b.data.followUpAt), notes: b.data.notes, cvId: b.data.cvId ?? null, letterId: b.data.letterId ?? null,
    },
  });
  return count ? NextResponse.json({ ok: true }) : jsonError("Candidature introuvable.", 404);
});

/** Déplacement Kanban : change de colonne et/ou de position, puis renumérote la colonne cible. */
export const PATCH = authed<IdCtx>(async (user, req, { params }) => {
  const b = await body(req, moveSchema);
  if ("error" in b) return b.error;
  const app = await prisma.application.findFirst({ where: { id: params.id, userId: user.id }, select: { id: true } });
  if (!app) return jsonError("Candidature introuvable.", 404);
  const column = await prisma.application.findMany({ where: { userId: user.id, status: b.data.status, NOT: { id: app.id } }, orderBy: { rank: "asc" }, select: { id: true } });
  const ids = column.map((c) => c.id);
  ids.splice(Math.min(b.data.rank, ids.length), 0, app.id);
  await prisma.$transaction(ids.map((id, rank) => prisma.application.update({ where: { id }, data: id === app.id ? { rank, status: b.data.status } : { rank } })));
  return NextResponse.json({ ok: true });
});

export const DELETE = authed<IdCtx>(async (user, _req, { params }) => {
  const { count } = await prisma.application.deleteMany({ where: { id: params.id, userId: user.id } });
  return count ? NextResponse.json({ ok: true }) : jsonError("Candidature introuvable.", 404);
});
