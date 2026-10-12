import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, body } from "@/lib/route";
import { jsonError } from "@/lib/api";
import { requireFeature } from "@/lib/entitlements";
import { fromDbMode, getOwnedCv, toCvData, toDbFields } from "@/lib/cvs";
import { mergeSkills } from "@/lib/scanner/compare";
import { applySchema } from "@/lib/scanner/schema";

export const runtime = "nodejs";

/** « Ajouter au CV » : ajoute les compétences choisies (sans doublon) et, si fourni, remplace la présentation. */
export const POST = authed(async (user, req) => {
  const gate = await requireFeature(user.id, "scanner");
  if (gate) return gate;
  const b = await body(req, applySchema);
  if ("error" in b) return b.error;
  const cv = await getOwnedCv(user.id, b.data.cvId);
  if (!cv) return jsonError("CV introuvable.", 404);
  const data = toCvData(cv);
  const merged = mergeSkills(data.competences, b.data.addSkills);
  data.competences = merged.value;
  if (b.data.profil) data.profil = b.data.profil;
  const f = toDbFields({ title: cv.title, mode: fromDbMode(cv.mode), data });
  await prisma.cv.update({ where: { id: cv.id }, data: { data: f.data } });
  return NextResponse.json({ added: merged.added, profil: !!b.data.profil });
});
