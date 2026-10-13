import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";
import { SESSION_COOKIE, verifySession } from "./session";
import { verificationEnabled } from "./email/config";

export type CurrentUser = { id: string; name: string; email: string; role: "USER" | "ADMIN" };
export type SessionUser = CurrentUser & { verified: boolean };

/** Utilisateur de la session, vérifié en base, même si son e-mail n'est pas encore confirmé. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const user = await prisma.user.findUnique({ where: { id: session.sub }, select: { id: true, name: true, email: true, role: true, emailVerifiedAt: true, sessionVersion: true } });
  // Jeton révoqué (déconnexion, changement de mot de passe) : version différente de celle en base.
  if (!user || user.sessionVersion !== (session.sv ?? 0)) return null;
  const { emailVerifiedAt, sessionVersion: _sv, ...rest } = user;
  void _sv;
  return { ...rest, role: user.role === "ADMIN" ? "ADMIN" : "USER", verified: !!emailVerifiedAt || !verificationEnabled() };
}

/** Utilisateur courant autorisé (null si session absente/invalide, compte supprimé ou e-mail non vérifié). */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const u = await getSessionUser();
  if (!u || !u.verified) return null;
  const { verified: _v, ...user } = u;
  void _v;
  return user;
}

/** Pages protégées : connexion requise, puis e-mail vérifié. */
export async function requirePageUser(): Promise<CurrentUser> {
  const u = await getSessionUser();
  if (!u) redirect("/connexion");
  if (!u.verified) redirect("/verification");
  const { verified: _v, ...user } = u;
  void _v;
  return user;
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
