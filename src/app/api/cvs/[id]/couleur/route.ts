import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { authed, body, type IdCtx } from "@/lib/route";
import { jsonError } from "@/lib/api";
import { colorAllowed, templateAllowed, upsellResponse } from "@/lib/entitlements";
import { TEMPLATE_IDS } from "@/lib/cv-templates";

const schema = z.object({ couleur: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Couleur invalide (#RRGGBB).").optional(), template: z.enum(TEMPLATE_IDS).optional() })
  .refine((v) => v.couleur || v.template, "Rien à modifier.");

/** Change uniquement la couleur et/ou le modèle d'un CV (liste « Mes CV »). */
export const PATCH = authed<IdCtx>(async (user, req, { params }) => {
  const b = await body(req, schema);
  if ("error" in b) return b.error;
  const cv = await prisma.cv.findFirst({ where: { id: params.id, userId: user.id }, select: { data: true } });
  if (!cv) return jsonError("CV introuvable.", 404);
  if (b.data.couleur && !(await colorAllowed(user.id, b.data.couleur))) return upsellResponse("color");
  if (b.data.template && !(await templateAllowed(user.id, b.data.template))) return upsellResponse("template");
  const data: Prisma.JsonObject = { ...((cv.data ?? {}) as Prisma.JsonObject) };
  if (b.data.couleur) data.couleur = b.data.couleur.toUpperCase();
  if (b.data.template) data.template = b.data.template;
  await prisma.cv.updateMany({ where: { id: params.id, userId: user.id }, data: { data } });
  return NextResponse.json({ ok: true, couleur: data.couleur, template: data.template });
});
