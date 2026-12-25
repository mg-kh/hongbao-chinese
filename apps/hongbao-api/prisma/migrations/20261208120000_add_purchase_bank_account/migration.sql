-- AlterTable
-- Bank account an order was paid to. `paymentType` stays as the bankName
-- snapshot for display; filtering uses this id.
ALTER TABLE "Purchase" ADD COLUMN "bankAccountId" TEXT;

-- Backfill: link existing orders whose paymentType names exactly one account.
-- Ambiguous (shared bank name) or unknown names stay NULL.
UPDATE "Purchase" p
SET "bankAccountId" = b."id"
FROM "BankAccount" b
WHERE p."bankAccountId" IS NULL
  AND p."paymentType" = b."bankName"
  AND (SELECT COUNT(*) FROM "BankAccount" b2 WHERE b2."bankName" = b."bankName") = 1;

-- CreateIndex
CREATE INDEX "Purchase_bankAccountId_idx" ON "Purchase"("bankAccountId");

-- AddForeignKey
ALTER TABLE "Purchase" ADD CONSTRAINT "Purchase_bankAccountId_fkey" FOREIGN KEY ("bankAccountId") REFERENCES "BankAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;
