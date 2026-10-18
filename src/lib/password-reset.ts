import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "./db";
import { getMailer } from "./email/mailer";
import { passwordResetEmail } from "./email/templates";
import { SECURITY as S } from "./security-config";

export const hashResetToken = (t: string) => createHash("sha256").update(t).digest("hex");
export const RESET_TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

/** Crée un lien de réinitialisation (les anciens liens non utilisés sont annulés) et l'envoie. */
export async function sendResetLink(user: { id: string; name: string; email: string }, origin: string) {
  const token = randomBytes(32).toString("base64url");
  await prisma.$transaction([
    prisma.passwordReset.deleteMany({ where: { userId: user.id, usedAt: null } }),
    prisma.passwordReset.create({ data: { userId: user.id, tokenHash: hashResetToken(token), expiresAt: new Date(Date.now() + S.RESET_TTL_MS) } }),
  ]);
  const mailer = getMailer();
  if (!mailer) return { sent: false };
  const mail = passwordResetEmail({ name: user.name, link: `${origin}/mot-de-passe/nouveau?t=${token}`, minutes: Math.round(S.RESET_TTL_MS / 60_000) });
  const r = await mailer.send({ to: user.email, ...mail });
  return { sent: r.ok };
}

/** Lien valide ? (existe, non utilisé, non expiré) */
export async function findValidReset(token: string) {
  if (!RESET_TOKEN_RE.test(token)) return null;
  const row = await prisma.passwordReset.findUnique({ where: { tokenHash: hashResetToken(token) } });
  if (!row || row.usedAt || row.expiresAt.getTime() < Date.now()) return null;
  return row;
}
