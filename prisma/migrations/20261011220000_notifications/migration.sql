-- AlterTable
ALTER TABLE "User" ADD COLUMN "notifRead" JSONB NOT NULL DEFAULT '[]';
