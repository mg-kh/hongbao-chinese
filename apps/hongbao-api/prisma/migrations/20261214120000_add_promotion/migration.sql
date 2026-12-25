-- CreateEnum
CREATE TYPE "PromotionType" AS ENUM ('PERCENTAGE', 'SALE_PRICE');

-- AlterTable
ALTER TABLE "PurchaseItem" ADD COLUMN     "promotionDiscount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "promotionId" TEXT,
ADD COLUMN     "promotionName" TEXT;

-- CreateTable
CREATE TABLE "Promotion" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "discountType" "PromotionType" NOT NULL DEFAULT 'PERCENTAGE',
    "discountValue" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Promotion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PromotionItem" (
    "id" TEXT NOT NULL,
    "promotionId" TEXT NOT NULL,
    "courseId" TEXT,
    "mockTestId" TEXT,
    "flashcardId" TEXT,
    "salePrice" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PromotionItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Promotion_isActive_endsAt_idx" ON "Promotion"("isActive", "endsAt");

-- CreateIndex
CREATE INDEX "Promotion_createdAt_idx" ON "Promotion"("createdAt");

-- CreateIndex
CREATE INDEX "PromotionItem_courseId_idx" ON "PromotionItem"("courseId");

-- CreateIndex
CREATE INDEX "PromotionItem_mockTestId_idx" ON "PromotionItem"("mockTestId");

-- CreateIndex
CREATE INDEX "PromotionItem_flashcardId_idx" ON "PromotionItem"("flashcardId");

-- CreateIndex
CREATE UNIQUE INDEX "PromotionItem_promotionId_courseId_key" ON "PromotionItem"("promotionId", "courseId");

-- CreateIndex
CREATE UNIQUE INDEX "PromotionItem_promotionId_mockTestId_key" ON "PromotionItem"("promotionId", "mockTestId");

-- CreateIndex
CREATE UNIQUE INDEX "PromotionItem_promotionId_flashcardId_key" ON "PromotionItem"("promotionId", "flashcardId");

-- CreateIndex
CREATE INDEX "PurchaseItem_promotionId_idx" ON "PurchaseItem"("promotionId");

-- AddForeignKey
ALTER TABLE "PromotionItem" ADD CONSTRAINT "PromotionItem_promotionId_fkey" FOREIGN KEY ("promotionId") REFERENCES "Promotion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PromotionItem" ADD CONSTRAINT "PromotionItem_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PromotionItem" ADD CONSTRAINT "PromotionItem_mockTestId_fkey" FOREIGN KEY ("mockTestId") REFERENCES "MockTest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PromotionItem" ADD CONSTRAINT "PromotionItem_flashcardId_fkey" FOREIGN KEY ("flashcardId") REFERENCES "Flashcard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PurchaseItem" ADD CONSTRAINT "PurchaseItem_promotionId_fkey" FOREIGN KEY ("promotionId") REFERENCES "Promotion"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Every promotion item points at exactly one product.
ALTER TABLE "PromotionItem" ADD CONSTRAINT "PromotionItem_single_product_check" CHECK (num_nonnulls("courseId", "mockTestId", "flashcardId") = 1);

-- Values must make sense for their type: a percent off is 1-99, a sale
-- price and per-item override are non-negative MMK.
ALTER TABLE "Promotion" ADD CONSTRAINT "Promotion_discount_value_check" CHECK (
  ("discountType" = 'PERCENTAGE' AND "discountValue" BETWEEN 1 AND 99)
  OR ("discountType" = 'SALE_PRICE' AND "discountValue" >= 0)
);
ALTER TABLE "PromotionItem" ADD CONSTRAINT "PromotionItem_sale_price_check" CHECK ("salePrice" IS NULL OR "salePrice" >= 0);
