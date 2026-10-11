import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { authed, body, type IdCtx } from "@/lib/route";
import { jsonError } from "@/lib/api";
import { colorAllowed, upsellResponse } from "@/lib/entitlements";

const schema = z.object({ couleur: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Couleur invalide (#RRGGBB).") });

/** Change uniquement la couleur d'un CV (liste « Mes CV »). */
export const PATCH = authed<IdCtx>(async (user, req, { params }) => {
  const b = await body(req, schema);
  if ("error" in b) return b.error;
  const cv = await prisma.cv.findFirst({ where: { id: params.id, userId: user.id }, select: { data: true } });
  if (!cv) return jsonError("CV introuvable.", 404);
  if (!(await colorAllowed(user.id, b.data.couleur))) return upsellResponse("color");
  const data = { ...((cv.data ?? {}) as Prisma.JsonObject), couleur: b.data.couleur.toUpperCase() };
  await prisma.cv.updateMany({ where: { id: params.id, userId: user.id }, data: { data } });
  return NextResponse.json({ ok: true, couleur: data.couleur });
});
