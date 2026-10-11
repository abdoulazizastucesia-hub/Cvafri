import "server-only";
import { NextResponse } from "next/server";
import { prisma } from "./db";
import { SECURITY } from "./security-config";

/**
 * Limiteur persistant (Postgres) : fonctionne entre instances Vercel.
 * Toutes les mises à jour sont atomiques (INSERT … ON CONFLICT DO UPDATE).
 */
export type Lock = { locked: boolean; retryAfterSec: number };
// Horloges Node et Postgres pouvant différer de quelques secondes, on borne par la durée de verrou maximale configurée.
const MAX_LOCK_SEC = Math.max(SECURITY.LOGIN_LOCK_MS, SECURITY.OTP_LOCK_MS) / 1000;
const secsUntil = (d: Date | null) => (d ? Math.min(MAX_LOCK_SEC, Math.max(0, Math.ceil((d.getTime() - Date.now()) / 1000))) : 0);

/** Verrou actif le plus long parmi plusieurs clés. */
export async function activeLock(keys: string[]): Promise<Lock> {
  const rows = await prisma.authThrottle.findMany({ where: { key: { in: keys }, lockedUntil: { gt: new Date() } }, select: { lockedUntil: true } });
  const s = Math.max(0, ...rows.map((r) => secsUntil(r.lockedUntil)));
  return { locked: s > 0, retryAfterSec: s };
}

/** Enregistre un échec ; verrouille la clé quand `max` échecs sont atteints dans la fenêtre. */
export async function recordFailure(key: string, max: number, windowMs: number, lockMs: number): Promise<{ count: number; lock: Lock }> {
  const [row] = await prisma.$queryRaw<{ count: number; lockedUntil: Date | null }[]>`
    INSERT INTO "AuthThrottle" ("key", "count", "windowStart", "lockedUntil", "updatedAt")
    VALUES (${key}, 1, now(), CASE WHEN 1 >= ${max} THEN now() + ${lockMs} * interval '1 millisecond' ELSE NULL END, now())
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "AuthThrottle"."windowStart" < now() - ${windowMs} * interval '1 millisecond'
                       OR ("AuthThrottle"."lockedUntil" IS NOT NULL AND "AuthThrottle"."lockedUntil" <= now())
                     THEN 1 ELSE "AuthThrottle"."count" + 1 END,
      "windowStart" = CASE WHEN "AuthThrottle"."windowStart" < now() - ${windowMs} * interval '1 millisecond'
                       OR ("AuthThrottle"."lockedUntil" IS NOT NULL AND "AuthThrottle"."lockedUntil" <= now())
                     THEN now() ELSE "AuthThrottle"."windowStart" END,
      "lockedUntil" = CASE
        WHEN (CASE WHEN "AuthThrottle"."windowStart" < now() - ${windowMs} * interval '1 millisecond'
                     OR ("AuthThrottle"."lockedUntil" IS NOT NULL AND "AuthThrottle"."lockedUntil" <= now())
                   THEN 1 ELSE "AuthThrottle"."count" + 1 END) >= ${max}
          THEN now() + ${lockMs} * interval '1 millisecond'
        WHEN "AuthThrottle"."lockedUntil" IS NOT NULL AND "AuthThrottle"."lockedUntil" <= now() THEN NULL
        ELSE "AuthThrottle"."lockedUntil" END,
      "updatedAt" = now()
    RETURNING "count", "lockedUntil"`;
  const s = secsUntil(row.lockedUntil);
  return { count: Number(row.count), lock: { locked: s > 0, retryAfterSec: s } };
}

/** Remise à zéro (connexion réussie, code validé). */
export async function resetKeys(keys: string[]) {
  await prisma.authThrottle.deleteMany({ where: { key: { in: keys } } });
}

/** Quota en fenêtre fixe : `limit` actions par `windowMs`. */
export async function takeQuota(key: string, limit: number, windowMs: number): Promise<{ ok: boolean; retryAfterSec: number }> {
  const [row] = await prisma.$queryRaw<{ count: number; windowStart: Date }[]>`
    INSERT INTO "AuthThrottle" ("key", "count", "windowStart", "updatedAt") VALUES (${key}, 1, now(), now())
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "AuthThrottle"."windowStart" < now() - ${windowMs} * interval '1 millisecond' THEN 1 ELSE "AuthThrottle"."count" + 1 END,
      "windowStart" = CASE WHEN "AuthThrottle"."windowStart" < now() - ${windowMs} * interval '1 millisecond' THEN now() ELSE "AuthThrottle"."windowStart" END,
      "updatedAt" = now()
    RETURNING "count", "windowStart"`;
  const ok = Number(row.count) <= limit;
  return { ok, retryAfterSec: ok ? 0 : Math.max(1, Math.ceil((row.windowStart.getTime() + windowMs - Date.now()) / 1000)) };
}

/** Annule la dernière prise de quota (ex. envoi d'e-mail échoué). */
export async function refundQuota(key: string) {
  await prisma.authThrottle.updateMany({ where: { key, count: { gt: 0 } }, data: { count: { decrement: 1 } } });
}

/** « Réessaie dans 27 min » / « dans 45 s ». */
export function retryText(sec: number) {
  if (sec <= 60) return `${Math.max(1, sec)} s`;
  return `${Math.ceil(sec / 60)} min`;
}

/** Nettoyage opportuniste des entrées périmées (appelé de temps en temps). */
export async function pruneThrottle() {
  if (Math.random() > 0.02) return;
  await prisma.authThrottle.deleteMany({ where: { updatedAt: { lt: new Date(Date.now() - 24 * 3_600_000) }, OR: [{ lockedUntil: null }, { lockedUntil: { lt: new Date() } }] } });
}

/** Réponse 429 standard avec le temps restant (« Réessaie dans 27 min »). */
export const lockedResponse = (retryAfterSec: number, what: string) =>
  NextResponse.json(
    { error: `Trop de tentatives : par sécurité, ${what}. Réessaie dans ${retryText(retryAfterSec)}.`, locked: true, retryAfter: retryAfterSec },
    { status: 429, headers: { "Retry-After": String(retryAfterSec) } },
  );
