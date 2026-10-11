// Supprime les comptes de test E2E (@test.cvafri.app) et leurs CV (cascade).
// Exécuté uniquement au build si CLEANUP_TEST_USERS=1 (ex. vercel deploy --build-env CLEANUP_TEST_USERS=1).
import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
async function main() {
  const where = { email: { endsWith: "@test.cvafri.app" }, role: "USER" as const };
  const n = await prisma.user.count({ where });
  const { count } = await prisma.user.deleteMany({ where });
  const users = await prisma.user.count();
  const cvs = await prisma.cv.count();
  console.log(`[cleanup] comptes de test trouvés : ${n}, supprimés : ${count} — reste ${users} utilisateur(s), ${cvs} CV.`);
}
main().finally(() => prisma.$disconnect());
