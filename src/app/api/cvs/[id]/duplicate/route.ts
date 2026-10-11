import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, body, type IdCtx } from "@/lib/route";
import { duplicateSchema } from "@/lib/modules-validation";
import { fromDbMode, getOwnedCv, toCvData, toDbFields } from "@/lib/cvs";
import { skillsList } from "@/components/cv/types";
import { jsonError } from "@/lib/api";
import { requireFeature } from "@/lib/entitlements";

/** Duplique un CV en version adaptée à une offre (compétences ajoutées, titre fixé). */
export const POST = authed<IdCtx>(async (user, req, { params }) => {
  const gate = await requireFeature(user.id, "adapter");
  if (gate) return gate;
  const b = await body(req, duplicateSchema);
  if ("error" in b) return b.error;
  const cv = await getOwnedCv(user.id, params.id);
  if (!cv) return jsonError("CV introuvable.", 404);
  if ((await prisma.cv.count({ where: { userId: user.id } })) >= 50) return jsonError("Limite de 50 CV atteinte.", 403);
  const data = toCvData(cv);
  const have = new Set(skillsList(data.competences).map((s) => s.toLowerCase()));
  const extra = b.data.addSkills.filter((s) => !have.has(s.toLowerCase()));
  data.competences = [...skillsList(data.competences), ...extra].join(", ").slice(0, 1000);
  if (b.data.posteVise) data.posteVise = b.data.posteVise;
  const fields = toDbFields({ title: b.data.title, mode: fromDbMode(cv.mode), data });
  const copy = await prisma.cv.create({ data: { userId: user.id, ...fields, titleLocked: true }, select: { id: true } });
  return NextResponse.json({ cv: copy, added: extra }, { status: 201 });
});
