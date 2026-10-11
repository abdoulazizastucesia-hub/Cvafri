import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, type IdCtx } from "@/lib/route";
import { jsonError } from "@/lib/api";

export const GET = authed<IdCtx>(async (user, _req, { params }) => {
  const report = await prisma.scoreReport.findFirst({ where: { id: params.id, userId: user.id } });
  return report ? NextResponse.json({ report }) : jsonError("Rapport introuvable.", 404);
});

export const DELETE = authed<IdCtx>(async (user, _req, { params }) => {
  const { count } = await prisma.scoreReport.deleteMany({ where: { id: params.id, userId: user.id } });
  return count ? NextResponse.json({ ok: true }) : jsonError("Rapport introuvable.", 404);
});
