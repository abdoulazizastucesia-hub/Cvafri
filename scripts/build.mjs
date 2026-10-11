// Build Vercel/local : mappe les variables Neon (intégration Vercel) vers celles de Prisma,
// applique les migrations, seed l'admin (si SEED_ADMIN_PASSWORD), puis next build.
import "dotenv/config";
import { execSync } from "node:child_process";

const env = { ...process.env };
// Intégration Neon : DATABASE_URL (poolée) + DATABASE_URL_UNPOOLED (directe)
if (!env.DIRECT_URL && env.DATABASE_URL_UNPOOLED) env.DIRECT_URL = env.DATABASE_URL_UNPOOLED;
if (!env.DIRECT_URL && env.POSTGRES_URL_NON_POOLING) env.DIRECT_URL = env.POSTGRES_URL_NON_POOLING;
if (!env.DATABASE_URL && env.POSTGRES_PRISMA_URL) env.DATABASE_URL = env.POSTGRES_PRISMA_URL;
if (env.DATABASE_URL && !env.DIRECT_URL) env.DIRECT_URL = env.DATABASE_URL;

const run = (cmd) => {
  console.log(`\n▶ ${cmd}`);
  execSync(cmd, { stdio: "inherit", env });
};

if (!env.DATABASE_URL) {
  console.error("✖ DATABASE_URL manquant : configure la base Postgres (voir DEPLOIEMENT.md).");
  process.exit(1);
}
run("npx prisma generate");
run("npx prisma migrate deploy");
run("npx tsx prisma/seed.ts");
run("npx next build");
