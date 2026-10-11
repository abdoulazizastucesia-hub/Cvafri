-- CreateEnum
CREATE TYPE "LetterType" AS ENUM ('MOTIVATION', 'RECOMMANDATION', 'STAGE', 'SPONTANEE');

-- CreateEnum
CREATE TYPE "Tone" AS ENUM ('FORMEL', 'STANDARD');

-- CreateEnum
CREATE TYPE "EmailType" AS ENUM ('CANDIDATURE', 'RELANCE', 'REMERCIEMENT', 'ACCEPTATION', 'REFUS', 'INFORMATION');

-- CreateEnum
CREATE TYPE "AppStatus" AS ENUM ('A_POSTULER', 'ENVOYEE', 'ENTRETIEN', 'OFFRE', 'REFUS');

-- AlterTable
ALTER TABLE "Cv" ADD COLUMN     "titleLocked" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "Letter" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "LetterType" NOT NULL,
    "tone" "Tone" NOT NULL DEFAULT 'FORMEL',
    "title" VARCHAR(120) NOT NULL,
    "data" JSONB NOT NULL,
    "cvId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Letter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailDraft" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "EmailType" NOT NULL,
    "tone" "Tone" NOT NULL DEFAULT 'FORMEL',
    "title" VARCHAR(120) NOT NULL,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmailDraft_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Application" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "company" VARCHAR(120) NOT NULL,
    "position" VARCHAR(120) NOT NULL,
    "link" VARCHAR(500) NOT NULL DEFAULT '',
    "status" "AppStatus" NOT NULL DEFAULT 'A_POSTULER',
    "rank" INTEGER NOT NULL DEFAULT 0,
    "appliedAt" DATE,
    "followUpAt" DATE,
    "notes" TEXT NOT NULL DEFAULT '',
    "cvId" TEXT,
    "letterId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Application_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Checklist" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "items" JSONB NOT NULL,
    "applicationId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Checklist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScoreReport" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "cvId" TEXT,
    "cvTitle" VARCHAR(120) NOT NULL,
    "mode" "CvMode" NOT NULL,
    "offerTitle" VARCHAR(160) NOT NULL DEFAULT '',
    "offerText" TEXT NOT NULL DEFAULT '',
    "atsScore" INTEGER NOT NULL,
    "matchScore" INTEGER,
    "result" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ScoreReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Letter_userId_updatedAt_idx" ON "Letter"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "EmailDraft_userId_updatedAt_idx" ON "EmailDraft"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "Application_userId_status_rank_idx" ON "Application"("userId", "status", "rank");

-- CreateIndex
CREATE UNIQUE INDEX "Checklist_applicationId_key" ON "Checklist"("applicationId");

-- CreateIndex
CREATE INDEX "Checklist_userId_updatedAt_idx" ON "Checklist"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "ScoreReport_userId_createdAt_idx" ON "ScoreReport"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "ScoreReport_cvId_createdAt_idx" ON "ScoreReport"("cvId", "createdAt");

-- AddForeignKey
ALTER TABLE "Letter" ADD CONSTRAINT "Letter_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Letter" ADD CONSTRAINT "Letter_cvId_fkey" FOREIGN KEY ("cvId") REFERENCES "Cv"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailDraft" ADD CONSTRAINT "EmailDraft_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_cvId_fkey" FOREIGN KEY ("cvId") REFERENCES "Cv"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_letterId_fkey" FOREIGN KEY ("letterId") REFERENCES "Letter"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Checklist" ADD CONSTRAINT "Checklist_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Checklist" ADD CONSTRAINT "Checklist_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScoreReport" ADD CONSTRAINT "ScoreReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScoreReport" ADD CONSTRAINT "ScoreReport_cvId_fkey" FOREIGN KEY ("cvId") REFERENCES "Cv"("id") ON DELETE SET NULL ON UPDATE CASCADE;
