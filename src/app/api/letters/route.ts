import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, body } from "@/lib/route";
import { letterSchema } from "@/lib/modules-validation";
import { checkLinks } from "@/lib/owned";
import { jsonError } from "@/lib/api";
import { defaultLetterTitle } from "@/lib/templates/letters";
import { withQuota } from "@/lib/entitlements";

export const GET = authed(async (user) =>
  NextResponse.json({ letters: await prisma.letter.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, select: { id: true, type: true, tone: true, title: true, updatedAt: true } }) })
);

export const POST = authed(async (user, req) => {
  const b = await body(req, letterSchema);
  if ("error" in b) return b.error;
  const linkErr = await checkLinks(user.id, { cvId: b.data.cvId });
  if (linkErr) return jsonError(linkErr, 404);
  if ((await prisma.letter.count({ where: { userId: user.id } })) >= 100) return jsonError("Limite de 100 lettres atteinte.", 403);
  const r = await withQuota(user.id, "letter", (db) => db.letter.create({
    data: { userId: user.id, type: b.data.type, tone: b.data.tone, title: b.data.title || defaultLetterTitle(b.data.type, b.data.data), data: b.data.data, cvId: b.data.cvId ?? null },
    select: { id: true, title: true },
  }));
  if ("blocked" in r) return r.blocked;
  return NextResponse.json({ letter: r.value }, { status: 201 });
});
