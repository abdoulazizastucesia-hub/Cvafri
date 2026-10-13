import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { parseCvSave } from "@/lib/validation";
import { fromDbMode, getOwnedCv, toCvData, toDbFields } from "@/lib/cvs";
import { jsonError, readJson, safe } from "@/lib/api";
import { colorAllowed, templateAllowed, upsellResponse } from "@/lib/entitlements";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, props: Ctx) {
  const params = await props.params;
  return safe(async () => {
    const user = await getCurrentUser();
    if (!user) return jsonError("Non authentifié.", 401);
    const cv = await getOwnedCv(user.id, params.id);
    if (!cv) return jsonError("CV introuvable.", 404);
    return NextResponse.json({ cv: { id: cv.id, title: cv.title, mode: fromDbMode(cv.mode), data: toCvData(cv), updatedAt: cv.updatedAt } });
  });
}

export async function PUT(req: Request, props: Ctx) {
  const params = await props.params;
  return safe(async () => {
    const user = await getCurrentUser();
    if (!user) return jsonError("Non authentifié.", 401);
    const parsed = parseCvSave(await readJson(req));
    if (!parsed.ok) return NextResponse.json(parsed.body, { status: parsed.status });
    const existing = await prisma.cv.findFirst({ where: { id: params.id, userId: user.id }, select: { titleLocked: true } });
    if (!existing) return jsonError("CV introuvable.", 404);
    if (!(await colorAllowed(user.id, parsed.data.data.couleur))) return upsellResponse("color");
    if (!(await templateAllowed(user.id, parsed.data.data.template))) return upsellResponse("template");
    const { title, ...rest } = toDbFields(parsed.data);
    // Titre fixé (ex. version adaptée) : conservé sauf si un nouveau titre est explicitement envoyé.
    await prisma.cv.updateMany({
      where: { id: params.id, userId: user.id },
      data: existing.titleLocked && !parsed.data.title ? rest : { ...rest, title },
    });
    return NextResponse.json({ ok: true });
  });
}

export async function DELETE(_req: Request, props: Ctx) {
  const params = await props.params;
  return safe(async () => {
    const user = await getCurrentUser();
    if (!user) return jsonError("Non authentifié.", 401);
    const { count } = await prisma.cv.deleteMany({ where: { id: params.id, userId: user.id } });
    if (!count) return jsonError("CV introuvable.", 404);
    return NextResponse.json({ ok: true });
  });
}
