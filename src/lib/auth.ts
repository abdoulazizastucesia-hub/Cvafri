import "server-only";
import { cookies } from "next/headers";
import { prisma } from "./db";
import { SESSION_COOKIE, verifySession } from "./session";

export type CurrentUser = { id: string; name: string; email: string; role: "USER" | "ADMIN" };

/** Utilisateur courant, vérifié en base (null si session absente/invalide/utilisateur supprimé). */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const user = await prisma.user.findUnique({ where: { id: session.sub }, select: { id: true, name: true, email: true, role: true } });
  if (!user) return null;
  return { ...user, role: user.role === "ADMIN" ? "ADMIN" : "USER" };
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : parts[0][1] ?? "";
  return (first + last).toUpperCase();
}

export function roleLabel(role: "USER" | "ADMIN") {
  return role === "ADMIN" ? "Administrateur" : "Candidat";
}
