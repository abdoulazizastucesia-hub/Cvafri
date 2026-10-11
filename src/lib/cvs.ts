import "server-only";
import type { Cv, Prisma } from "@prisma/client";
import { prisma } from "./db";
import { cvDataSchema, type CvInput } from "./validation";
import type { CvData, CvMode } from "@/components/cv/types";

export const toDbMode = (m: CvMode) => (m === "intl" ? ("INTERNATIONAL" as const) : ("LOCAL" as const));
export const fromDbMode = (m: string): CvMode => (m === "INTERNATIONAL" ? "intl" : "local");

export function deriveTitle(input: CvInput) {
  if (input.title?.trim()) return input.title.trim().slice(0, 120);
  const d = input.data;
  return (d.posteVise || d.experiences[0]?.poste || [d.prenom, d.nom].filter(Boolean).join(" ") || "CV sans titre").slice(0, 120);
}

/** Sépare la photo (data URL, déjà validée par Zod) du JSON : elle est stockée en bytea. */
export function toDbFields(input: CvInput) {
  const { photo, ...rest } = input.data;
  const m = /^data:(image\/(?:png|jpeg));base64,(.+)$/.exec(photo);
  return {
    title: deriveTitle(input),
    mode: toDbMode(input.mode),
    data: rest as Prisma.InputJsonObject,
    photo: m ? Buffer.from(m[2], "base64") : null,
    photoMime: m ? m[1] : null,
  };
}

/** Reconstitue le CvData complet (photo incluse) depuis la ligne en base. */
export function toCvData(cv: Pick<Cv, "data" | "photo" | "photoMime">): CvData {
  const parsed = cvDataSchema.safeParse({ ...(typeof cv.data === "object" && cv.data ? cv.data : {}), photo: "" });
  const data = parsed.success ? parsed.data : cvDataSchema.parse({});
  if (cv.photo && cv.photoMime) data.photo = `data:${cv.photoMime};base64,${Buffer.from(cv.photo).toString("base64")}`;
  return data;
}

/** Récupère un CV appartenant à l'utilisateur (null sinon — jamais de fuite inter-comptes). */
export async function getOwnedCv(userId: string, id: string) {
  return prisma.cv.findFirst({ where: { id, userId } });
}

export async function listCvs(userId: string) {
  return prisma.cv.findMany({ where: { userId }, orderBy: { updatedAt: "desc" }, select: { id: true, title: true, mode: true, updatedAt: true } });
}
