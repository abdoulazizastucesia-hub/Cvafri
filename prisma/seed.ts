// Seed idempotent de l'administrateur CVafri.
// - crée admin@cvafri.app s'il n'existe pas (mot de passe = SEED_ADMIN_PASSWORD)
// - s'il existe : garantit nom + rôle ADMIN, sans toucher au mot de passe
//   (sauf SEED_ADMIN_RESET_PASSWORD=1)
// - sans SEED_ADMIN_PASSWORD : ne fait rien (n'échoue pas le build)
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const ADMIN_EMAIL = "admin@cvafri.app";
const ADMIN_NAME = "Abdoul Aziz Konan KABORE";

async function main() {
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password) {
    console.log("[seed] SEED_ADMIN_PASSWORD absent : seed ignoré.");
    return;
  }
  if (password.length < 12) throw new Error("[seed] SEED_ADMIN_PASSWORD trop court (12 caractères minimum).");

  const prisma = new PrismaClient();
  try {
    const existing = await prisma.user.findUnique({ where: { email: ADMIN_EMAIL } });
    if (!existing) {
      await prisma.user.create({ data: { email: ADMIN_EMAIL, name: ADMIN_NAME, role: "ADMIN", plan: "PREMIUM", planExpiresAt: null, emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(password, 12) } });
      console.log("[seed] Administrateur créé :", ADMIN_EMAIL);
    } else {
      const reset = process.env.SEED_ADMIN_RESET_PASSWORD === "1";
      await prisma.user.update({
        where: { email: ADMIN_EMAIL },
        data: { name: ADMIN_NAME, role: "ADMIN", plan: "PREMIUM", planExpiresAt: null, emailVerifiedAt: existing.emailVerifiedAt ?? new Date(), ...(reset ? { passwordHash: await bcrypt.hash(password, 12) } : {}) },
      });
      console.log(`[seed] Administrateur à jour${reset ? " (mot de passe réinitialisé)" : ""} :`, ADMIN_EMAIL);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
