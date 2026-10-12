import "server-only";
import { NextResponse } from "next/server";
import { prisma } from "./db";
import { can, effectivePlan, monthStart, type Usage } from "./entitlements-core";
import { isFreeTemplate, type TemplateId } from "./cv-templates";
import { DEFAULT_CV_COLOR, normalizeColor } from "./cv-colors";
import { FEATURE_COPY, PLAN_LABEL, type Feature, type PlanId } from "./plans";

export type Entitlements = {
  plan: PlanId;
  planLabel: string;
  expiresAt: string | null;
  paid: boolean;
  usage: Usage;
};

export async function planOf(userId: string, now = new Date()) {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { plan: true, planExpiresAt: true, role: true } });
  if (!u) return { plan: "FREE" as PlanId, expiresAt: null };
  return effectivePlan({ plan: u.plan, planExpiresAt: u.planExpiresAt, role: u.role === "ADMIN" ? "ADMIN" : "USER" }, now);
}

export async function usageOf(userId: string, now = new Date()): Promise<Usage> {
  const [cvs, letters, scoresThisMonth] = await Promise.all([
    prisma.cv.count({ where: { userId } }),
    prisma.letter.count({ where: { userId } }),
    prisma.scoreReport.count({ where: { userId, createdAt: { gte: monthStart(now) } } }),
  ]);
  return { cvs, letters, scoresThisMonth };
}

export async function getEntitlements(userId: string): Promise<Entitlements> {
  const [p, usage] = await Promise.all([planOf(userId), usageOf(userId)]);
  return { plan: p.plan, planLabel: PLAN_LABEL[p.plan], expiresAt: p.expiresAt?.toISOString() ?? null, paid: p.plan !== "FREE", usage };
}

/** Réponse 402 standard : le client affiche la fenêtre « Passe à Pro ». */
export function upsellResponse(feature: Feature) {
  const c = FEATURE_COPY[feature];
  return NextResponse.json({ error: c.text, upsell: true, feature }, { status: 402 });
}

/** Vérifie un droit ; renvoie une réponse 402 si refusé, sinon null. */
export async function requireFeature(userId: string, feature: Feature): Promise<Response | null> {
  const { plan } = await planOf(userId);
  if (feature === "scanner") return plan === "PREMIUM" ? null : upsellResponse(feature);
  if (plan !== "FREE") return null;
  const needsUsage = feature === "cv" || feature === "letter" || feature === "score";
  const usage = needsUsage ? await usageOf(userId) : undefined;
  return can(plan, feature, usage) ? null : upsellResponse(feature);
}

type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

/**
 * Création soumise à quota (CV, lettre, score) : pour un compte gratuit, vérifie la limite
 * et crée dans une même transaction verrouillée par utilisateur (pas de contournement par requêtes simultanées).
 */
export async function withQuota<T>(userId: string, feature: "cv" | "letter" | "score", create: (tx: Tx | typeof prisma) => Promise<T>): Promise<{ blocked: Response } | { value: T }> {
  const { plan } = await planOf(userId);
  if (plan !== "FREE") return { value: await create(prisma) };
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${"quota:" + userId}))::text AS l`;
    const usage =
      feature === "cv"
        ? { cvs: await tx.cv.count({ where: { userId } }) }
        : feature === "letter"
          ? { letters: await tx.letter.count({ where: { userId } }) }
          : { scoresThisMonth: await tx.scoreReport.count({ where: { userId, createdAt: { gte: monthStart() } } }) };
    if (!can("FREE", feature, usage)) return { blocked: upsellResponse(feature) };
    return { value: await create(tx) };
  });
}

/**
 * Couleur personnalisée : payante. Un compte gratuit garde le violet CVafri,
 * ou une couleur déjà enregistrée sur l'un de ses CV (données existantes conservées).
 */
export async function colorAllowed(userId: string, couleur: string | undefined | null): Promise<boolean> {
  const c = normalizeColor(couleur ?? undefined);
  if (c === DEFAULT_CV_COLOR) return true;
  const { plan } = await planOf(userId);
  if (plan !== "FREE") return true;
  const rows = await prisma.$queryRaw<{ n: bigint }[]>`SELECT COUNT(*)::bigint AS n FROM "Cv" WHERE "userId" = ${userId} AND UPPER("data"->>'couleur') = ${c}`;
  return Number(rows[0]?.n ?? 0) > 0;
}

/** Modèle Pro : réservé aux offres payantes (Moderne et Minimal ATS restent gratuits). */
export async function templateAllowed(userId: string, template: string | undefined | null): Promise<boolean> {
  if (!template || isFreeTemplate(template as TemplateId)) return true;
  const { plan } = await planOf(userId);
  return plan !== "FREE";
}

/** Export d'un compte gratuit (ou expiré) : modèle Pro -> Moderne, couleur non autorisée -> violet. */
export async function exportableCv<T extends { template: string; couleur: string }>(userId: string, data: T): Promise<T> {
  let out = data;
  if (!(await templateAllowed(userId, data.template))) out = { ...out, template: "moderne" };
  if (!(await colorAllowed(userId, data.couleur))) out = { ...out, couleur: DEFAULT_CV_COLOR };
  return out;
}

/** Offre active, sérialisable pour le client (sidebar, sélecteur de couleur, fenêtre « Passe à Pro »). */
export async function clientPlan(userId: string) {
  const p = await planOf(userId);
  return { plan: p.plan, planLabel: PLAN_LABEL[p.plan], expiresAt: p.expiresAt?.toISOString() ?? null, paid: p.plan !== "FREE" };
}
