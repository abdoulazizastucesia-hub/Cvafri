# Déploiement Vercel

Variables d'environnement (Production) :

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | Postgres, connexion poolée (Neon : fournie par l'intégration) |
| `DIRECT_URL` | Postgres, connexion directe pour les migrations (sinon `DATABASE_URL_UNPOOLED` de Neon est utilisée automatiquement) |
| `SESSION_SECRET` | ≥ 32 caractères aléatoires (`openssl rand -base64 48`) |
| `SEED_ADMIN_PASSWORD` | mot de passe initial de admin@cvafri.app (≥ 12 caractères) |

Le build (`node scripts/build.mjs`) exécute `prisma migrate deploy`, le seed idempotent de l'administrateur puis `next build`.

Photos : stockées en base (colonne `bytea`, 2 Mo max), aucun fichier sur disque.
PDF : `@react-pdf/renderer` (polices standard embarquées), compatible fonctions serverless.
