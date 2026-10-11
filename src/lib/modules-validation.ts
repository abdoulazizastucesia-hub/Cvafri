import { z } from "zod";

const fields = z
  .record(z.string().max(40), z.string().max(3000))
  .refine((r) => Object.keys(r).length <= 40, "Trop de champs.")
  .default({});
const optId = z.string().max(40).nullable().optional();
const isoDay = z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide.")]).default("");

export const toneSchema = z.enum(["FORMEL", "STANDARD"]);

export const letterSchema = z.object({
  type: z.enum(["MOTIVATION", "RECOMMANDATION", "STAGE", "SPONTANEE"]),
  tone: toneSchema.default("FORMEL"),
  title: z.string().trim().max(120).optional(),
  cvId: optId,
  data: fields,
});

export const emailSchema = z.object({
  type: z.enum(["CANDIDATURE", "RELANCE", "REMERCIEMENT", "ACCEPTATION", "REFUS", "INFORMATION"]),
  tone: toneSchema.default("FORMEL"),
  title: z.string().trim().max(120).optional(),
  data: fields,
});

export const APP_STATUSES = ["A_POSTULER", "ENVOYEE", "ENTRETIEN", "OFFRE", "REFUS"] as const;

export const applicationSchema = z.object({
  company: z.string().trim().min(1, "Indique l'entreprise.").max(120),
  position: z.string().trim().min(1, "Indique le poste.").max(120),
  link: z.union([z.literal(""), z.string().trim().url("Lien invalide (https://…).").max(500)]).default(""),
  status: z.enum(APP_STATUSES).default("A_POSTULER"),
  appliedAt: isoDay,
  followUpAt: isoDay,
  notes: z.string().max(5000).default(""),
  cvId: optId,
  letterId: optId,
});

export const moveSchema = z.object({ status: z.enum(APP_STATUSES), rank: z.number().int().min(0).max(10000) });

export const checklistSchema = z.object({
  title: z.string().trim().min(1, "Donne un titre à la checklist.").max(120),
  items: z.array(z.object({ id: z.string().max(40), label: z.string().trim().min(1).max(160), done: z.boolean() })).max(60, "60 éléments maximum."),
  applicationId: optId,
});

export const scoreSchema = z.object({
  cvId: z.string().min(1, "Choisis un CV.").max(40),
  offerTitle: z.string().trim().max(160).default(""),
  offerText: z.string().max(20000, "Offre trop longue (20 000 caractères max).").default(""),
});

export const duplicateSchema = z.object({
  title: z.string().trim().min(1).max(120),
  addSkills: z.array(z.string().trim().min(1).max(80)).max(40).default([]),
  posteVise: z.string().trim().max(200).optional(),
});

export const dayToDate = (s: string) => (s ? new Date(`${s}T00:00:00.000Z`) : null);
export const dateToDay = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");
