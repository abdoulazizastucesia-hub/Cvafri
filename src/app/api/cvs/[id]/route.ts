import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { cvSaveSchema, firstError } from "@/lib/validation";
import { fromDbMode, getOwnedCv, toCvData, toDbFields } from "@/lib/cvs";
import { jsonError, readJson, safe } from "@/lib/api";

type Ctx = { params: { id: string } };

export async function GET(_req: Request, { params }: Ctx) {
  return safe(async () => {
    const user = await getCurrentUser();
    if (!user) return jsonError("Non authentifié.", 401);
    const cv = await getOwnedCv(user.id, params.id);
    if (!cv) return jsonError("CV introuvable.", 404);
    return NextResponse.json({ cv: { id: cv.id, title: cv.title, mode: fromDbMode(cv.mode), data: toCvData(cv), updatedAt: cv.updatedAt } });
  });
}

export async function PUT(req: Request, { params }: Ctx) {
  return safe(async () => {
    const user = await getCurrentUser();
    if (!user) return jsonError("Non authentifié.", 401);
    const parsed = cvSaveSchema.safeParse(await readJson(req));
    if (!parsed.success) return jsonError(firstError(parsed.error));
    const existing = await prisma.cv.findFirst({ where: { id: params.id, userId: user.id }, select: { titleLocked: true } });
    if (!existing) return jsonError("CV introuvable.", 404);
    const { title, ...rest } = toDbFields(parsed.data);
    // Titre fixé (ex. version adaptée) : conservé sauf si un nouveau titre est explicitement envoyé.
    await prisma.cv.updateMany({
      where: { id: params.id, userId: user.id },
      data: existing.titleLocked && !parsed.data.title ? rest : { ...rest, title },
    });
    return NextResponse.json({ ok: true });
  });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  return safe(async () => {
    const user = await getCurrentUser();
    if (!user) return jsonError("Non authentifié.", 401);
    const { count } = await prisma.cv.deleteMany({ where: { id: params.id, userId: user.id } });
    if (!count) return jsonError("CV introuvable.", 404);
    return NextResponse.json({ ok: true });
  });
}
