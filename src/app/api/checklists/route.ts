import { requireFeature } from "@/lib/entitlements";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, body } from "@/lib/route";
import { checklistSchema } from "@/lib/modules-validation";
import { checkLinks } from "@/lib/owned";
import { jsonError } from "@/lib/api";
import { listChecklists } from "@/lib/applications";

export const GET = authed(async (user) => NextResponse.json({ checklists: await listChecklists(user.id) }));

export const POST = authed(async (user, req) => {
  const gate = await requireFeature(user.id, "checklist");
  if (gate) return gate;
  const b = await body(req, checklistSchema);
  if ("error" in b) return b.error;
  const linkErr = await checkLinks(user.id, { applicationId: b.data.applicationId });
  if (linkErr) return jsonError(linkErr, 404);
  if (b.data.applicationId && (await prisma.checklist.count({ where: { applicationId: b.data.applicationId } }))) return jsonError("Cette candidature a déjà une checklist.", 409);
  if ((await prisma.checklist.count({ where: { userId: user.id } })) >= 100) return jsonError("Limite de 100 checklists atteinte.", 403);
  const checklist = await prisma.checklist.create({ data: { userId: user.id, title: b.data.title, items: b.data.items, applicationId: b.data.applicationId ?? null }, select: { id: true } });
  return NextResponse.json({ checklist }, { status: 201 });
});
