import { requireFeature } from "@/lib/entitlements";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, body } from "@/lib/route";
import { applicationSchema, dayToDate } from "@/lib/modules-validation";
import { checkLinks } from "@/lib/owned";
import { jsonError } from "@/lib/api";
import { listApplications } from "@/lib/applications";

export const GET = authed(async (user) => NextResponse.json({ applications: await listApplications(user.id) }));

export const POST = authed(async (user, req) => {
  const gate = await requireFeature(user.id, "tracker");
  if (gate) return gate;
  const b = await body(req, applicationSchema);
  if ("error" in b) return b.error;
  const linkErr = await checkLinks(user.id, { cvId: b.data.cvId, letterId: b.data.letterId });
  if (linkErr) return jsonError(linkErr, 404);
  if ((await prisma.application.count({ where: { userId: user.id } })) >= 300) return jsonError("Limite de 300 candidatures atteinte.", 403);
  const last = await prisma.application.findFirst({ where: { userId: user.id, status: b.data.status }, orderBy: { rank: "desc" }, select: { rank: true } });
  const app = await prisma.application.create({
    data: {
      userId: user.id, company: b.data.company, position: b.data.position, link: b.data.link, status: b.data.status, rank: (last?.rank ?? -1) + 1,
      appliedAt: dayToDate(b.data.appliedAt), followUpAt: dayToDate(b.data.followUpAt), notes: b.data.notes, cvId: b.data.cvId ?? null, letterId: b.data.letterId ?? null,
    },
    select: { id: true },
  });
  return NextResponse.json({ application: app }, { status: 201 });
});
