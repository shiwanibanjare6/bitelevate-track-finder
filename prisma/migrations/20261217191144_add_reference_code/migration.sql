/*
  Warnings:

  - A unique constraint covering the columns `[referenceCode]` on the table `Applicant` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Applicant" ADD COLUMN     "referenceCode" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Applicant_referenceCode_key" ON "Applicant"("referenceCode");
