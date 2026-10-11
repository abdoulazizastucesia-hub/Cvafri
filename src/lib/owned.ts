import "server-only";
import { prisma } from "./db";

/** Vérifie que les ressources liées appartiennent bien à l'utilisateur (sinon message d'erreur). */
export async function checkLinks(userId: string, links: { cvId?: string | null; letterId?: string | null; applicationId?: string | null }): Promise<string | null> {
  if (links.cvId && !(await prisma.cv.count({ where: { id: links.cvId, userId } }))) return "CV lié introuvable.";
  if (links.letterId && !(await prisma.letter.count({ where: { id: links.letterId, userId } }))) return "Lettre liée introuvable.";
  if (links.applicationId && !(await prisma.application.count({ where: { id: links.applicationId, userId } }))) return "Candidature liée introuvable.";
  return null;
}
