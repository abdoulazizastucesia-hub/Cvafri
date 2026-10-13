import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, type IdCtx } from "@/lib/route";
import { jsonError } from "@/lib/api";

/** Désactive (révoque) un lien de partage : il cesse immédiatement de fonctionner. */
export const DELETE = authed<IdCtx>(async (user, _req, { params }) => {
  const { count } = await prisma.cvShare.updateMany({ where: { id: params.id, userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } });
  return count ? NextResponse.json({ ok: true }) : jsonError("Lien introuvable.", 404);
});
