-- AlterTable
ALTER TABLE "CouponRedemption" ADD COLUMN     "flashcardId" TEXT,
ADD COLUMN     "mockTestId" TEXT;

-- CreateTable
CREATE TABLE "CouponMockTest" (
    "couponId" TEXT NOT NULL,
    "mockTestId" TEXT NOT NULL,

    CONSTRAINT "CouponMockTest_pkey" PRIMARY KEY ("couponId","mockTestId")
);

-- CreateTable
CREATE TABLE "CouponFlashcard" (
    "couponId" TEXT NOT NULL,
    "flashcardId" TEXT NOT NULL,

    CONSTRAINT "CouponFlashcard_pkey" PRIMARY KEY ("couponId","flashcardId")
);

-- CreateIndex
CREATE INDEX "CouponMockTest_mockTestId_idx" ON "CouponMockTest"("mockTestId");

-- CreateIndex
CREATE INDEX "CouponFlashcard_flashcardId_idx" ON "CouponFlashcard"("flashcardId");

-- AddForeignKey
ALTER TABLE "CouponMockTest" ADD CONSTRAINT "CouponMockTest_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "Coupon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CouponMockTest" ADD CONSTRAINT "CouponMockTest_mockTestId_fkey" FOREIGN KEY ("mockTestId") REFERENCES "MockTest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CouponFlashcard" ADD CONSTRAINT "CouponFlashcard_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "Coupon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CouponFlashcard" ADD CONSTRAINT "CouponFlashcard_flashcardId_fkey" FOREIGN KEY ("flashcardId") REFERENCES "Flashcard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

