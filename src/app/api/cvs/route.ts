import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { cvSaveSchema, firstError } from "@/lib/validation";
import { listCvs, toDbFields } from "@/lib/cvs";
import { jsonError, readJson, safe } from "@/lib/api";

export async function GET() {
  return safe(async () => {
    const user = await getCurrentUser();
    if (!user) return jsonError("Non authentifié.", 401);
    return NextResponse.json({ cvs: await listCvs(user.id) });
  });
}

export async function POST(req: Request) {
  return safe(async () => {
    const user = await getCurrentUser();
    if (!user) return jsonError("Non authentifié.", 401);
    const parsed = cvSaveSchema.safeParse(await readJson(req));
    if (!parsed.success) return jsonError(firstError(parsed.error));
    const count = await prisma.cv.count({ where: { userId: user.id } });
    if (count >= 50) return jsonError("Limite de 50 CV atteinte.", 403);
    const cv = await prisma.cv.create({
      data: { userId: user.id, ...toDbFields(parsed.data) },
      select: { id: true, title: true, updatedAt: true },
    });
    return NextResponse.json({ cv }, { status: 201 });
  });
}
