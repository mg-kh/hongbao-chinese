-- AlterTable
ALTER TABLE "PromoCodeRedemption" ADD COLUMN     "planId" TEXT;

-- AlterTable
ALTER TABLE "PromotionItem" ADD COLUMN     "planId" TEXT;

-- AlterTable
ALTER TABLE "PurchaseItem" ADD COLUMN     "durationMonths" INTEGER,
ADD COLUMN     "planId" TEXT;

-- CreateTable
CREATE TABLE "PromoCodePlan" (
    "promoCodeId" TEXT NOT NULL,
    "planId" TEXT NOT NULL,

    CONSTRAINT "PromoCodePlan_pkey" PRIMARY KEY ("promoCodeId","planId")
);

-- CreateTable
CREATE TABLE "SubscriptionPlan" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "months" INTEGER NOT NULL,
    "price" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SubscriptionPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subscription" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "planId" TEXT,
    "orderNo" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "expiredAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PromoCodePlan_planId_idx" ON "PromoCodePlan"("planId");

-- CreateIndex
CREATE INDEX "SubscriptionPlan_isActive_sortOrder_idx" ON "SubscriptionPlan"("isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Subscription_userId_key" ON "Subscription"("userId");

-- CreateIndex
CREATE INDEX "Subscription_expiredAt_idx" ON "Subscription"("expiredAt");

-- CreateIndex
CREATE INDEX "Subscription_planId_idx" ON "Subscription"("planId");

-- CreateIndex
CREATE INDEX "PromoCodeRedemption_planId_idx" ON "PromoCodeRedemption"("planId");

-- CreateIndex
CREATE INDEX "PromotionItem_planId_idx" ON "PromotionItem"("planId");

-- CreateIndex
CREATE UNIQUE INDEX "PromotionItem_promotionId_planId_key" ON "PromotionItem"("promotionId", "planId");

-- CreateIndex
CREATE INDEX "PurchaseItem_planId_idx" ON "PurchaseItem"("planId");

-- AddForeignKey
ALTER TABLE "PromoCodePlan" ADD CONSTRAINT "PromoCodePlan_promoCodeId_fkey" FOREIGN KEY ("promoCodeId") REFERENCES "PromoCode"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PromoCodePlan" ADD CONSTRAINT "PromoCodePlan_planId_fkey" FOREIGN KEY ("planId") REFERENCES "SubscriptionPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PromoCodeRedemption" ADD CONSTRAINT "PromoCodeRedemption_planId_fkey" FOREIGN KEY ("planId") REFERENCES "SubscriptionPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PromotionItem" ADD CONSTRAINT "PromotionItem_planId_fkey" FOREIGN KEY ("planId") REFERENCES "SubscriptionPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PurchaseItem" ADD CONSTRAINT "PurchaseItem_planId_fkey" FOREIGN KEY ("planId") REFERENCES "SubscriptionPlan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_planId_fkey" FOREIGN KEY ("planId") REFERENCES "SubscriptionPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Plan rows count as the line's single product.
ALTER TABLE "PurchaseItem" DROP CONSTRAINT "PurchaseItem_single_product_check";
ALTER TABLE "PurchaseItem" ADD CONSTRAINT "PurchaseItem_single_product_check" CHECK (num_nonnulls("courseId", "mockTestId", "flashcardId", "planId") <= 1);
ALTER TABLE "PurchaseItem" ADD CONSTRAINT "PurchaseItem_plan_months_check" CHECK ("planId" IS NULL OR "durationMonths" > 0);
ALTER TABLE "PromotionItem" DROP CONSTRAINT "PromotionItem_single_product_check";
ALTER TABLE "PromotionItem" ADD CONSTRAINT "PromotionItem_single_product_check" CHECK (num_nonnulls("courseId", "mockTestId", "flashcardId", "planId") = 1);

ALTER TABLE "SubscriptionPlan" ADD CONSTRAINT "SubscriptionPlan_months_check" CHECK ("months" > 0);
ALTER TABLE "SubscriptionPlan" ADD CONSTRAINT "SubscriptionPlan_price_check" CHECK ("price" > 0);

-- A promo code with no attached plans applies to every plan, so codes that
-- were limited to certain products would silently become valid for all plans.
-- Turn them off; an admin can pick plans and switch them back on.
UPDATE "PromoCode" p SET "isActive" = false, "updatedAt" = CURRENT_TIMESTAMP
WHERE p."isActive" AND (
  EXISTS (SELECT 1 FROM "PromoCodeCourse" c WHERE c."promoCodeId" = p."id")
  OR EXISTS (SELECT 1 FROM "PromoCodeMockTest" m WHERE m."promoCodeId" = p."id")
  OR EXISTS (SELECT 1 FROM "PromoCodeFlashcard" f WHERE f."promoCodeId" = p."id")
);

-- Codes applied to a product still sitting in someone's cart: the cart is
-- gone, so give those uses back.
WITH released AS (
  DELETE FROM "PromoCodeRedemption" r
  WHERE NOT EXISTS (SELECT 1 FROM "PurchaseItem" i WHERE i."promoCodeRedemptionId" = r."id")
    AND EXISTS (SELECT 1 FROM "PromoCode" p WHERE p."id" = r."promoCodeId")
    -- Older orders didn't link their redemption; keep any that match one.
    AND NOT EXISTS (
      SELECT 1 FROM "PurchaseItem" i
      JOIN "Purchase" o ON o."id" = i."purchaseId"
      WHERE o."userId" = r."userId"
        AND i."promoCodeRedemptionId" IS NULL
        AND (i."courseId" = r."courseId" OR i."mockTestId" = r."mockTestId" OR i."flashcardId" = r."flashcardId")
    )
  RETURNING r."promoCodeId"
)
UPDATE "PromoCode" p SET "usedCount" = GREATEST(p."usedCount" - x.n, 0)
FROM (SELECT "promoCodeId", COUNT(*)::int AS n FROM released GROUP BY 1) x
WHERE x."promoCodeId" = p."id";
