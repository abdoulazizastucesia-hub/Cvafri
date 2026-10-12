import { z } from "zod";

const s = (max: number) => z.string().trim().max(max).default("");
export const offerFieldsSchema = z.object({
  poste: s(160), entreprise: s(160), lieu: s(160), contrat: s(60),
  dateLimite: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).default(""),
  diplome: s(240), niveau: z.number().int().min(-2).max(8).nullable().default(null),
  experienceAns: z.number().int().min(0).max(40).nullable().default(null),
  hardSkills: z.array(z.string().trim().min(1).max(80)).max(40).default([]),
  softSkills: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  langues: z.array(z.object({ nom: z.string().trim().min(1).max(40), niveau: z.string().trim().max(30) })).max(10).default([]),
  documents: z.array(z.string().trim().min(1).max(120)).max(30).default([]),
  emails: z.array(z.string().trim().max(160)).max(5).default([]),
  adresse: s(240), lien: s(500), reference: s(60),
});

export const scanSchema = z.object({
  text: z.string().max(20000, "Texte trop long (20 000 caractères max).").default(""),
  cvId: z.string().max(40).nullable().optional(),
  fields: offerFieldsSchema.optional(),
}).refine((v) => v.fields || v.text.trim().split(/\s+/).length >= 5, "Le texte de l'offre est trop court.");

export const applySchema = z.object({
  cvId: z.string().min(1).max(40),
  addSkills: z.array(z.string().trim().min(1).max(80)).max(40).default([]),
  profil: z.string().trim().max(600).optional(),
});
