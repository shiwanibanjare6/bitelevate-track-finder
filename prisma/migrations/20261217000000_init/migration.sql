CREATE TYPE "Track" AS ENUM ('FULLSTACK', 'UIUX', 'PYTHON_AI');
CREATE TYPE "Status" AS ENUM ('NEW', 'REVIEWED', 'SHORTLISTED', 'REJECTED');
CREATE TABLE "Applicant" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT,
  "college" TEXT NOT NULL,
  "gradYear" INTEGER NOT NULL,
  "githubUrl" TEXT,
  "hoursPerWeek" INTEGER NOT NULL,
  "motivation" TEXT,
  "recommendedTrack" "Track" NOT NULL,
  "chosenTrack" "Track" NOT NULL,
  "matchScore" INTEGER NOT NULL,
  "quizAnswers" JSONB NOT NULL,
  "status" "Status" NOT NULL DEFAULT 'NEW',
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Applicant_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Applicant_email_key" ON "Applicant"("email");
CREATE INDEX "Applicant_chosenTrack_status_idx" ON "Applicant"("chosenTrack", "status");
