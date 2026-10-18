import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE, cookieOptions, verifySession } from "@/lib/session";
import { PENDING_COOKIE } from "@/lib/pending";

export const runtime = "nodejs";

/**
 * Déconnexion : le cookie est effacé ET la version de session est incrémentée en base,
 * ce qui invalide côté serveur tout jeton déjà émis (même copié avant la déconnexion).
 * Redirection relative : fonctionne derrière un proxy / tunnel.
 */
export async function POST() {
  const s = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (s) {
    try {
      await prisma.user.updateMany({ where: { id: s.sub, sessionVersion: s.sv ?? 0 }, data: { sessionVersion: { increment: 1 } } });
    } catch (e) {
      console.error("[logout] révocation impossible :", e instanceof Error ? e.message : "erreur");
    }
  }
  const res = new NextResponse(null, { status: 303, headers: { Location: "/connexion" } });
  res.cookies.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
  res.cookies.set(PENDING_COOKIE, "", { ...cookieOptions, maxAge: 0 });
  return res;
}
