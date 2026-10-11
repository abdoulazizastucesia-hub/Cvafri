import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authed, body } from "@/lib/route";
import { emailSchema } from "@/lib/modules-validation";
import { jsonError } from "@/lib/api";
import { defaultEmailTitle } from "@/lib/templates/emails";
import { requireFeature } from "@/lib/entitlements";

export const GET = authed(async (user) =>
  NextResponse.json({ emails: await prisma.emailDraft.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, select: { id: true, type: true, tone: true, title: true, updatedAt: true } }) })
);

export const POST = authed(async (user, req) => {
  const gate = await requireFeature(user.id, "email");
  if (gate) return gate;
  const b = await body(req, emailSchema);
  if ("error" in b) return b.error;
  if ((await prisma.emailDraft.count({ where: { userId: user.id } })) >= 200) return jsonError("Limite de 200 e-mails atteinte.", 403);
  const email = await prisma.emailDraft.create({
    data: { userId: user.id, type: b.data.type, tone: b.data.tone, title: b.data.title || defaultEmailTitle(b.data.type, b.data.data), data: b.data.data },
    select: { id: true, title: true },
  });
  return NextResponse.json({ email }, { status: 201 });
});
