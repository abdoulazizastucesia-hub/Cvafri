-- Comptes créés avant l'activation effective de la vérification d'e-mail (19/10/2026 ~07:00 UTC),
-- alors que le drapeau était encore éteint : considérés comme vérifiés (aucun blocage).
UPDATE "User" SET "emailVerifiedAt" = "createdAt" WHERE "emailVerifiedAt" IS NULL AND "createdAt" < TIMESTAMP '2026-10-19 07:00:00';
