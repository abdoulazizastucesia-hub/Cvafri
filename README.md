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

## Offres et paiements (v9)

- Offres : Gratuit, Pass Candidature (2 000 FCFA, 7 jours), Pro (3 500 FCFA/mois), Premium (7 500 FCFA/mois ou 60 000 FCFA/an). Catalogue : `src/lib/plans.ts`.
- Droits : `src/lib/entitlements-core.ts` (pur, testé) + `src/lib/entitlements.ts` (serveur). Toute limite renvoie HTTP 402 `{ upsell: true, feature }` ; le client ouvre la fenêtre « Passe à Pro ».
- Offre expirée → Gratuit automatiquement (calcul à la lecture). Admin = Premium permanent.
- Paiements : `src/lib/payments/` (interface `PaymentProvider`, SasPay, mock local). Une offre n'est activée qu'après vérification serveur (`/checkout-sessions/{id}/status/` puis `/payments/{id}/verify/`, montant et devise contrôlés), une seule fois (transition atomique).
- Webhook : `POST /api/paiements/webhook/saspay` (HMAC-SHA256 de `timestamp.corps`, ±5 min).
- Page de retour : `/paiement/retour?p=<id>` (interroge le serveur, n'active rien elle-même).
- Variables : voir `.env.example` (PAYMENTS_ENABLED, SASPAY_SECRET_KEY, SASPAY_WEBHOOK_SECRET, APP_URL).
