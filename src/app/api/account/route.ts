import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { SESSION_COOKIE, cookieOptions } from "@/lib/session";
import { takeQuota } from "@/lib/throttle";
import { jsonError, readJson, safe } from "@/lib/api";

const schema = z.object({ password: z.string().min(1, "Mot de passe requis.").max(200) });

/** Suppression définitive de son propre compte (et de toutes ses données, en cascade). */
export async function DELETE(req: Request) {
  return safe(async () => {
    const user = await getSessionUser();
    if (!user) return jsonError("Non authentifié.", 401);
    if (user.role === "ADMIN") return jsonError("Le compte administrateur ne peut pas être supprimé ici.", 403);
    if (!(await takeQuota(`del:${user.id}`, 5, 15 * 60_000)).ok) return jsonError("Trop de tentatives. Réessaie dans 15 min.", 429);
    const parsed = schema.safeParse(await readJson(req));
    if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Données invalides.");
    const row = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
    if (!row || !(await bcrypt.compare(parsed.data.password, row.passwordHash))) return jsonError("Mot de passe incorrect.", 403);
    await prisma.user.delete({ where: { id: user.id } });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
    return res;
  });
}
