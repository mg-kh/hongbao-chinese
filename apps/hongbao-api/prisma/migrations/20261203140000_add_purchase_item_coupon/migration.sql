-- AlterTable
ALTER TABLE "PurchaseItem" ADD COLUMN     "couponCode" TEXT,
ADD COLUMN     "couponDiscount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "couponRedemptionId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "PurchaseItem_couponRedemptionId_key" ON "PurchaseItem"("couponRedemptionId");

-- AddForeignKey
ALTER TABLE "PurchaseItem" ADD CONSTRAINT "PurchaseItem_couponRedemptionId_fkey" FOREIGN KEY ("couponRedemptionId") REFERENCES "CouponRedemption"("id") ON DELETE SET NULL ON UPDATE CASCADE;
