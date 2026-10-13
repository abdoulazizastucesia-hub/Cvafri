import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, body, type IdCtx } from "@/lib/route";
import { jsonError } from "@/lib/api";
import { takeQuota } from "@/lib/throttle";
import { createShare, listShares } from "@/lib/shares";
import { MAX_ACTIVE_SHARES, SHARE_EXPIRY_CHOICES } from "@/lib/share-core";

const schema = z.object({ expiresInDays: z.number().int().refine((n) => (SHARE_EXPIRY_CHOICES as readonly number[]).includes(n), "Durée invalide.") });

const owned = (userId: string, id: string) => prisma.cv.findFirst({ where: { id, userId }, select: { id: true } });

export const GET = authed<IdCtx>(async (user, _req, { params }) => {
  if (!(await owned(user.id, params.id))) return jsonError("CV introuvable.", 404);
  return NextResponse.json({ shares: await listShares(user.id, params.id) });
});

/** Crée un lien public en lecture seule pour ce CV. */
export const POST = authed<IdCtx>(async (user, req, { params }) => {
  const b = await body(req, schema);
  if ("error" in b) return b.error;
  if (!(await owned(user.id, params.id))) return jsonError("CV introuvable.", 404);
  if (!(await takeQuota(`share:${user.id}`, 30, 3_600_000)).ok) return jsonError("Trop de liens créés. Réessaie dans une heure.", 429);
  const active = await prisma.cvShare.count({ where: { userId: user.id, revokedAt: null, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] } });
  if (active >= MAX_ACTIVE_SHARES) return jsonError(`Limite de ${MAX_ACTIVE_SHARES} liens actifs atteinte : désactive un ancien lien.`, 403);
  return NextResponse.json({ share: await createShare(user.id, params.id, b.data.expiresInDays) }, { status: 201 });
});
