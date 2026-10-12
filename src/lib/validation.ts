import { z } from "zod";
import { CECR, NIVEAUX_FORMATION, NIVEAUX_LANGUE, normalizeCvData, type CvData } from "@/components/cv/types";
import { STEP_NAMES, validateCv } from "@/components/cv/validate";
import { DEFAULT_CV_COLOR } from "@/lib/cv-colors";
import { FONT_IDS, MAX_INTERETS, PROFIL_MAX, SECTION_IDS, TEMPLATE_IDS } from "@/lib/cv-templates";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide."),
  password: z.string().min(1, "Mot de passe requis.").max(200),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères.").max(80, "Nom trop long."),
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide.").max(160),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
    .max(200)
    .regex(/[A-Za-z]/, "Le mot de passe doit contenir au moins une lettre.")
    .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre."),
});

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const short = (max = 200) => z.string().trim().max(max).default("");

/** Photo : data URL JPEG/PNG, 2 Mo max, signature binaire vérifiée. */
export const photoSchema = z
  .string()
  .default("")
  .refine((v) => {
    if (!v) return true;
    const m = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(v);
    if (!m) return false;
    const buf = Buffer.from(m[2], "base64");
    if (buf.length > MAX_PHOTO_BYTES) return false;
    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    return m[1] === "png" ? isPng : isJpg;
  }, "Photo invalide : JPG ou PNG, 2 Mo maximum.");

const partialDate = z.union([z.literal(""), z.string().regex(/^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/, "Date invalide.")]).default("");

const experienceSchema = z.object({
  id: z.string().max(40),
  poste: short(),
  entreprise: short(),
  lieu: short(),
  debut: partialDate,
  fin: partialDate,
  enCours: z.boolean().default(false),
  missions: short(3000),
});

const formationSchema = z.object({
  id: z.string().max(40),
  niveau: z.enum(["", ...NIVEAUX_FORMATION]).default(""),
  serie: short(40),
  diplome: short(),
  etablissement: short(),
  ville: short(),
  specialite: short(),
  mention: short(60),
  debut: partialDate,
  fin: partialDate,
  enCours: z.boolean().default(false),
});

const langueSchema = z.object({
  id: z.string().max(40),
  nom: short(60),
  niveau: z.enum(NIVEAUX_LANGUE),
  cecr: z.enum(["", ...CECR]).default(""),
});

/** CvData v2. Les anciennes formes (v1 : une expérience/formation en champs plats) sont migrées à la volée. */
export const cvDataSchema = z.preprocess(
  (v) => normalizeCvData(v),
  z.object({
    nom: short(80),
    prenom: short(80),
    email: z.union([z.literal(""), z.string().trim().email("Adresse e-mail invalide.").max(160)]).default(""),
    telephone: short(40),
    photo: photoSchema,
    experiences: z.array(experienceSchema).max(30, "30 expériences maximum."),
    formations: z.array(formationSchema).max(20, "20 formations maximum."),
    langues: z.array(langueSchema).max(15, "15 langues maximum."),
    competences: short(1000),
    posteVise: short(),
    nationalite: short(80),
    ville: short(),
    sansExperience: z.boolean().default(false),
    couleur: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Couleur invalide (#RRGGBB).").default(DEFAULT_CV_COLOR),
    profil: z.string().max(PROFIL_MAX + 200, `Présentation : ${PROFIL_MAX} caractères conseillés au maximum.`).default(""),
    interets: z.array(z.string().max(40)).max(MAX_INTERETS, `${MAX_INTERETS} centres d'intérêt maximum.`).default([]),
    template: z.enum(TEMPLATE_IDS).default("moderne"),
    police: z.enum(FONT_IDS).default("jakarta"),
    ordre: z.array(z.enum(SECTION_IDS)).default([]),
    masquees: z.array(z.enum(["profil", ...SECTION_IDS])).default([]),
    photoForme: z.enum(["rond", "carre"]).default("rond"),
  })
);

export const cvModeSchema = z.enum(["local", "intl"]);

export const cvSaveSchema = z.object({
  title: z.string().trim().max(120).optional(),
  mode: cvModeSchema,
  data: cvDataSchema,
});

export type CvInput = z.infer<typeof cvSaveSchema>;

/**
 * Enregistrement final (« Terminé ») : mêmes règles d'obligation que l'assistant.
 * Les sauvegardes automatiques restent permissives pour qu'un CV incomplet puisse être repris plus tard.
 */
export const cvFinalSchema = cvSaveSchema.superRefine((v, ctx) => {
  for (const err of validateCv(v.data as CvData)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["data", err.field], message: `${STEP_NAMES[err.step]} : ${err.message}`, params: { step: err.step, field: err.field } });
  }
});

/** Choisit le schéma selon le drapeau `final` et formate les champs manquants (HTTP 422). */
export function parseCvSave(raw: unknown):
  | { ok: true; data: CvInput }
  | { ok: false; status: number; body: { error: string; fields?: { field: string; step: number; message: string }[] } } {
  const final = !!raw && typeof raw === "object" && (raw as { final?: unknown }).final === true;
  const parsed = (final ? cvFinalSchema : cvSaveSchema).safeParse(raw);
  if (parsed.success) return { ok: true, data: parsed.data };
  const custom = parsed.error.issues.flatMap((i) => (i.code === "custom" && i.params?.field ? [i] : []));
  if (final && custom.length && custom.length === parsed.error.issues.length) {
    return {
      ok: false, status: 422,
      body: {
        error: `CV incomplet : ${custom.length} champ${custom.length > 1 ? "s" : ""} obligatoire${custom.length > 1 ? "s" : ""} à compléter (${custom[0].message}).`,
        fields: custom.map((i) => ({ field: String(i.params!.field), step: Number(i.params!.step), message: i.message })),
      },
    };
  }
  return { ok: false, status: 400, body: { error: firstError(parsed.error) } };
}

export function firstError(err: z.ZodError) {
  return err.issues[0]?.message ?? "Données invalides.";
}
