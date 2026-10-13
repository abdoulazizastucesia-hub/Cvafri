import "server-only";
import { randomBytes } from "node:crypto";
import { prisma } from "./db";
import { isShareTokenFormat, shareState } from "./share-core";
import { exportableCv } from "./entitlements";
import { fromDbMode, toCvData } from "./cvs";

/** Jeton de 32 caractères base64url (192 bits aléatoires) : non devinable. */
export const newShareToken = () => randomBytes(24).toString("base64url");

const view = (s: { id: string; token: string; expiresAt: Date | null; revokedAt: Date | null; views: number; createdAt: Date }) => ({
  id: s.id, path: `/p/${s.token}`, expiresAt: s.expiresAt?.toISOString() ?? null, createdAt: s.createdAt.toISOString(), views: s.views, state: shareState(s),
});
export type ShareView = ReturnType<typeof view>;

export async function listShares(userId: string, cvId: string) {
  const rows = await prisma.cvShare.findMany({ where: { userId, cvId, revokedAt: null }, orderBy: { createdAt: "desc" }, take: 20 });
  return rows.map(view).filter((s) => s.state === "active");
}

export async function createShare(userId: string, cvId: string, days: number) {
  const s = await prisma.cvShare.create({ data: { userId, cvId, token: newShareToken(), expiresAt: days > 0 ? new Date(Date.now() + days * 86_400_000) : null } });
  return view(s);
}

/** Vue publique : uniquement les données du CV (aucun identifiant interne, aucune donnée du compte). */
export async function publicCvByToken(token: string) {
  if (!isShareTokenFormat(token)) return null;
  const s = await prisma.cvShare.findUnique({ where: { token }, include: { cv: { select: { data: true, photo: true, photoMime: true, mode: true, title: true } } } });
  if (!s || shareState(s) !== "active") return null;
  void prisma.cvShare.update({ where: { id: s.id }, data: { views: { increment: 1 } } }).catch(() => {});
  const data = await exportableCv(s.userId, toCvData(s.cv));
  return { data, mode: fromDbMode(s.cv.mode), expiresAt: s.expiresAt?.toISOString() ?? null };
}
