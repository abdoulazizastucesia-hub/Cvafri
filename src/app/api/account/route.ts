import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { SESSION_COOKIE, cookieOptions } from "@/lib/session";
import { takeQuota } from "@/lib/throttle";
import { jsonError, readJson, safe } from "@/lib/api";

const schema = z.object({ password: z.string().min(1, "Mot de passe requis.").max(200) });
// Compte Google/GitHub sans mot de passe : confirmation en retapant son adresse e-mail.
const emailSchema = z.object({ confirmEmail: z.string().trim().toLowerCase().min(1, "Tape ton adresse e-mail pour confirmer.").max(160) });

/** Suppression définitive de son propre compte (et de toutes ses données, en cascade). */
export async function DELETE(req: Request) {
  return safe(async () => {
    const user = await getSessionUser();
    if (!user) return jsonError("Non authentifié.", 401);
    if (user.role === "ADMIN") return jsonError("Le compte administrateur ne peut pas être supprimé ici.", 403);
    if (!(await takeQuota(`del:${user.id}`, 5, 15 * 60_000)).ok) return jsonError("Trop de tentatives. Réessaie dans 15 min.", 429);
    const body = await readJson(req);
    const row = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true, hasPassword: true, email: true } });
    if (!row) return jsonError("Non authentifié.", 401);
    if (row.hasPassword) {
      const parsed = schema.safeParse(body);
      if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Données invalides.");
      if (!(await bcrypt.compare(parsed.data.password, row.passwordHash))) return jsonError("Mot de passe incorrect.", 403);
    } else {
      const parsed = emailSchema.safeParse(body);
      if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Données invalides.");
      if (parsed.data.confirmEmail !== row.email.toLowerCase()) return jsonError("L'adresse e-mail ne correspond pas à ton compte.", 403);
    }
    await prisma.user.delete({ where: { id: user.id } });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
    return res;
  });
}
