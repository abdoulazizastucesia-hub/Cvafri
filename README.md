# CVafri

Application tout-en-un de dossier de candidature (CV, scores ATS, lettres, e-mails) pour l'Afrique francophone.

## Stack
Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Prisma + PostgreSQL · sessions JWT (jose) en cookie httpOnly · PDF via @react-pdf/renderer.

## Démarrage local
```bash
cp .env.example .env        # renseigner DATABASE_URL, DIRECT_URL, SESSION_SECRET, SEED_ADMIN_PASSWORD
npm install
npx prisma migrate deploy
npm run db:seed             # crée admin@cvafri.app
npm run dev                 # http://localhost:3000
```

## Scripts
- `npm run build` : migrations + seed admin + build Next (utilisé par Vercel)
- `npm run build:app` : build Next seul
- `npm run db:migrate:dev` : nouvelle migration en développement

## Sécurité
Middleware default-deny sur `/hub/**` et les API, validation Zod côté serveur, mots de passe bcrypt, limitation des tentatives de connexion, aucun secret dans le code (voir `.env.example`).

Déploiement : voir [DEPLOIEMENT.md](./DEPLOIEMENT.md).
