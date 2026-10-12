import { NextResponse } from "next/server";
import { authed, body } from "@/lib/route";
import { jsonError } from "@/lib/api";
import { requireFeature } from "@/lib/entitlements";
import { getOwnedCv, toCvData } from "@/lib/cvs";
import { extractOffer } from "@/lib/scanner/extract";
import { compareWithCv } from "@/lib/scanner/compare";
import { scanSchema } from "@/lib/scanner/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Scanner d'offre (Premium) : reçoit uniquement le TEXTE (l'OCR et la lecture PDF se font dans le navigateur,
 * aucun fichier n'est envoyé ni stocké). Rien n'est enregistré : extraction + comparaison à la volée.
 */
export const POST = authed(async (user, req) => {
  const gate = await requireFeature(user.id, "scanner");
  if (gate) return gate;
  const b = await body(req, scanSchema);
  if ("error" in b) return b.error;
  const fields = b.data.fields ?? extractOffer(b.data.text);
  let comparison = null;
  if (b.data.cvId) {
    const cv = await getOwnedCv(user.id, b.data.cvId);
    if (!cv) return jsonError("CV introuvable.", 404);
    comparison = compareWithCv({ ...toCvData(cv), photo: "" }, fields);
  }
  return NextResponse.json({ fields, comparison });
});
