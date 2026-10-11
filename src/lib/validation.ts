import { z } from "zod";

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

export const cvDataSchema = z.object({
  nom: short(80),
  prenom: short(80),
  email: z.union([z.literal(""), z.string().trim().email("Adresse e-mail invalide.").max(160)]).default(""),
  telephone: short(40),
  photo: photoSchema,
  diplome: short(),
  etablissement: short(),
  specialite: short(),
  periodeFormation: short(60),
  poste: short(),
  entreprise: short(),
  missions: short(2000),
  periodeExperience: short(60),
  lieuExperience: short(),
  competences: short(1000),
  posteVise: short(),
  nationalite: short(80),
  ville: short(),
});

export const cvModeSchema = z.enum(["local", "intl"]);

export const cvSaveSchema = z.object({
  title: z.string().trim().max(120).optional(),
  mode: cvModeSchema,
  data: cvDataSchema,
});

export type CvInput = z.infer<typeof cvSaveSchema>;

export function firstError(err: z.ZodError) {
  return err.issues[0]?.message ?? "Données invalides.";
}
