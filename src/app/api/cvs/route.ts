import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { parseCvSave } from "@/lib/validation";
import { listCvs, toDbFields } from "@/lib/cvs";
import { jsonError, readJson, safe } from "@/lib/api";
import { colorAllowed, templateAllowed, upsellResponse, withQuota } from "@/lib/entitlements";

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
    const parsed = parseCvSave(await readJson(req));
    if (!parsed.ok) return NextResponse.json(parsed.body, { status: parsed.status });
    const count = await prisma.cv.count({ where: { userId: user.id } });
    if (count >= 50) return jsonError("Limite de 50 CV atteinte.", 403);
    if (!(await colorAllowed(user.id, parsed.data.data.couleur))) return upsellResponse("color");
    if (!(await templateAllowed(user.id, parsed.data.data.template))) return upsellResponse("template");
    const r = await withQuota(user.id, "cv", (db) =>
      db.cv.create({ data: { userId: user.id, ...toDbFields(parsed.data) }, select: { id: true, title: true, updatedAt: true } })
    );
    if ("blocked" in r) return r.blocked;
    return NextResponse.json({ cv: r.value }, { status: 201 });
  });
}
