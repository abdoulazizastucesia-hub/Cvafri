// Build Vercel/local : DATABASE_URL (pooler, ex. Supabase 6543 + pgbouncer=true) pour l'app,
// DIRECT_URL (session pooler 5432 / connexion directe) pour les migrations. Repli sur les
// variables des intégrations Vercel (Neon/Postgres) seulement si DIRECT_URL est absent.
// applique les migrations, seed l'admin (si SEED_ADMIN_PASSWORD), puis next build.
import "dotenv/config";
import { execSync } from "node:child_process";

const env = { ...process.env };
// DIRECT_URL explicite prioritaire ; replis éventuels ci-dessous.
const directSource = env.DIRECT_URL ? "DIRECT_URL" : env.DATABASE_URL_UNPOOLED ? "DATABASE_URL_UNPOOLED" : env.POSTGRES_URL_NON_POOLING ? "POSTGRES_URL_NON_POOLING" : "DATABASE_URL";
if (!env.DIRECT_URL && env.DATABASE_URL_UNPOOLED) env.DIRECT_URL = env.DATABASE_URL_UNPOOLED;
if (!env.DIRECT_URL && env.POSTGRES_URL_NON_POOLING) env.DIRECT_URL = env.POSTGRES_URL_NON_POOLING;
if (!env.DATABASE_URL && env.POSTGRES_PRISMA_URL) env.DATABASE_URL = env.POSTGRES_PRISMA_URL;
if (env.DATABASE_URL && !env.DIRECT_URL) env.DIRECT_URL = env.DATABASE_URL;

const run = (cmd) => {
  console.log(`\n▶ ${cmd}`);
  execSync(cmd, { stdio: "inherit", env });
};

console.log(`ℹ Migrations via ${directSource} (valeurs non affichées).`);
run("npx prisma generate");
if (env.DATABASE_URL) {
  run("npx prisma migrate deploy");
  run("npx tsx prisma/seed.ts");
  if (env.CLEANUP_TEST_USERS === "1") run("npx tsx prisma/cleanup-test-users.ts");
} else if (env.VERCEL_ENV === "production" && env.REQUIRE_DATABASE === "1") {
  console.error("✖ DATABASE_URL manquant : configure la base Postgres (voir DEPLOIEMENT.md).");
  process.exit(1);
} else {
  // Déploiement provisoire : la landing fonctionne, les comptes/CV nécessitent la base.
  console.warn("⚠ DATABASE_URL absent : migrations et seed ignorés (base non encore provisionnée).");
}
run("npx next build");
