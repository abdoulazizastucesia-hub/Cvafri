import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { prisma } from "./db";
import { getMailer } from "./email/mailer";
import { verificationEmail } from "./email/templates";
import { SECURITY as S } from "./security-config";

const secret = () => process.env.SESSION_SECRET ?? "";
/** Code haché (HMAC-SHA256 lié au compte) : jamais stocké en clair. */
export const hashCode = (userId: string, code: string) => createHmac("sha256", secret()).update(`${userId}:${code}`).digest("hex");
export const newCode = () => String(randomInt(0, 10 ** S.OTP_LENGTH)).padStart(S.OTP_LENGTH, "0");

export function appUrl() {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

/** Crée (ou remplace) le code du compte et l'envoie. */
export async function issueCode(user: { id: string; name: string; email: string }): Promise<{ sent: boolean }> {
  const code = newCode();
  const now = new Date();
  await prisma.emailVerification.upsert({
    where: { userId: user.id },
    create: { userId: user.id, codeHash: hashCode(user.id, code), expiresAt: new Date(now.getTime() + S.OTP_TTL_MS), lastSentAt: now },
    update: { codeHash: hashCode(user.id, code), expiresAt: new Date(now.getTime() + S.OTP_TTL_MS), lastSentAt: now },
  });
  const mailer = getMailer();
  if (!mailer) return { sent: false };
  const mail = verificationEmail({ name: user.name, code, minutes: Math.round(S.OTP_TTL_MS / 60_000), appUrl: appUrl() });
  const r = await mailer.send({ to: user.email, ...mail });
  return { sent: r.ok };
}

export type CheckResult = "ok" | "invalid" | "expired" | "missing";

export async function checkCode(userId: string, code: string): Promise<CheckResult> {
  const row = await prisma.emailVerification.findUnique({ where: { userId } });
  if (!row) return "missing";
  const a = Buffer.from(row.codeHash, "hex");
  const b = Buffer.from(hashCode(userId, code), "hex");
  const same = a.length === b.length && timingSafeEqual(a, b);
  if (!same) return "invalid";
  if (row.expiresAt.getTime() < Date.now()) return "expired";
  return "ok";
}

/** Secondes avant de pouvoir redemander un code. */
export async function resendWait(userId: string) {
  const row = await prisma.emailVerification.findUnique({ where: { userId }, select: { lastSentAt: true } });
  if (!row) return 0;
  return Math.max(0, Math.ceil((row.lastSentAt.getTime() + S.RESEND_MIN_INTERVAL_MS - Date.now()) / 1000));
}
