# Déploiement Vercel

Variables d'environnement (Production) :

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | Postgres poolé — Supabase *transaction pooler* : `…pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1` |
| `DIRECT_URL` | Postgres pour les migrations — Supabase *session pooler* : même URL sur le port `5432`, sans `pgbouncer`/`connection_limit` |
| `REQUIRE_DATABASE` | `1` : le build de production échoue si la base n'est pas configurée |
| `SESSION_SECRET` | ≥ 32 caractères aléatoires (`openssl rand -base64 48`) |
| `SEED_ADMIN_PASSWORD` | mot de passe initial de admin@cvafri.app (≥ 12 caractères) |

Le build (`node scripts/build.mjs`) exécute `prisma migrate deploy`, le seed idempotent de l'administrateur puis `next build`.

Photos : stockées en base (colonne `bytea`, 2 Mo max), aucun fichier sur disque.
PDF : `@react-pdf/renderer` (polices standard embarquées), compatible fonctions serverless.

## Production actuelle (Supabase)

- URL : https://cvafri.tech (domaine principal ; www.cvafri.tech → 308 ; https://cvafri.vercel.app reste servi) — base Supabase (eu-west-1).
- Le build applique `prisma migrate deploy` via `DIRECT_URL`, puis le seed admin.
- Nettoyage ponctuel des comptes de test E2E (`@test.cvafri.app`) :
  `vercel deploy --prod --build-env CLEANUP_TEST_USERS=1`
- Note : la CLI Vercel ignore par défaut les dossiers nommés « CVS » (insensible à la casse) ;
  `.vercelignore` réinclut explicitement `src/app/api/cvs`.
- Les polices standard de pdfkit sont ajoutées au bundle via `outputFileTracingIncludes` (next.config.mjs).
