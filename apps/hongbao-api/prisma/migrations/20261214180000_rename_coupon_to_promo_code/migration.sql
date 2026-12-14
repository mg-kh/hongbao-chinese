-- Rename coupons to promo codes. Renames in place so existing data is kept.

-- RenameTables
ALTER TABLE "Coupon" RENAME TO "PromoCode";
ALTER TABLE "CouponCourse" RENAME TO "PromoCodeCourse";
ALTER TABLE "CouponMockTest" RENAME TO "PromoCodeMockTest";
ALTER TABLE "CouponFlashcard" RENAME TO "PromoCodeFlashcard";
ALTER TABLE "CouponRedemption" RENAME TO "PromoCodeRedemption";
ALTER TABLE "UserCoupon" RENAME TO "UserPromoCode";

-- RenameColumns
ALTER TABLE "PromoCodeCourse" RENAME COLUMN "couponId" TO "promoCodeId";
ALTER TABLE "PromoCodeMockTest" RENAME COLUMN "couponId" TO "promoCodeId";
ALTER TABLE "PromoCodeFlashcard" RENAME COLUMN "couponId" TO "promoCodeId";
ALTER TABLE "PromoCodeRedemption" RENAME COLUMN "couponId" TO "promoCodeId";
ALTER TABLE "UserPromoCode" RENAME COLUMN "couponId" TO "promoCodeId";
ALTER TABLE "PurchaseItem" RENAME COLUMN "couponCode" TO "promoCodeCode";
ALTER TABLE "PurchaseItem" RENAME COLUMN "couponDiscount" TO "promoCodeDiscount";
ALTER TABLE "PurchaseItem" RENAME COLUMN "couponRedemptionId" TO "promoCodeRedemptionId";

-- RenameConstraints
ALTER TABLE "PromoCode" RENAME CONSTRAINT "Coupon_pkey" TO "PromoCode_pkey";
ALTER TABLE "PromoCodeCourse" RENAME CONSTRAINT "CouponCourse_pkey" TO "PromoCodeCourse_pkey";
ALTER TABLE "PromoCodeCourse" RENAME CONSTRAINT "CouponCourse_couponId_fkey" TO "PromoCodeCourse_promoCodeId_fkey";
ALTER TABLE "PromoCodeCourse" RENAME CONSTRAINT "CouponCourse_courseId_fkey" TO "PromoCodeCourse_courseId_fkey";
ALTER TABLE "PromoCodeMockTest" RENAME CONSTRAINT "CouponMockTest_pkey" TO "PromoCodeMockTest_pkey";
ALTER TABLE "PromoCodeMockTest" RENAME CONSTRAINT "CouponMockTest_couponId_fkey" TO "PromoCodeMockTest_promoCodeId_fkey";
ALTER TABLE "PromoCodeMockTest" RENAME CONSTRAINT "CouponMockTest_mockTestId_fkey" TO "PromoCodeMockTest_mockTestId_fkey";
ALTER TABLE "PromoCodeFlashcard" RENAME CONSTRAINT "CouponFlashcard_pkey" TO "PromoCodeFlashcard_pkey";
ALTER TABLE "PromoCodeFlashcard" RENAME CONSTRAINT "CouponFlashcard_couponId_fkey" TO "PromoCodeFlashcard_promoCodeId_fkey";
ALTER TABLE "PromoCodeFlashcard" RENAME CONSTRAINT "CouponFlashcard_flashcardId_fkey" TO "PromoCodeFlashcard_flashcardId_fkey";
ALTER TABLE "PromoCodeRedemption" RENAME CONSTRAINT "CouponRedemption_pkey" TO "PromoCodeRedemption_pkey";
ALTER TABLE "PromoCodeRedemption" RENAME CONSTRAINT "CouponRedemption_couponId_fkey" TO "PromoCodeRedemption_promoCodeId_fkey";
ALTER TABLE "PromoCodeRedemption" RENAME CONSTRAINT "CouponRedemption_userId_fkey" TO "PromoCodeRedemption_userId_fkey";
ALTER TABLE "UserPromoCode" RENAME CONSTRAINT "UserCoupon_pkey" TO "UserPromoCode_pkey";
ALTER TABLE "UserPromoCode" RENAME CONSTRAINT "UserCoupon_userId_fkey" TO "UserPromoCode_userId_fkey";
ALTER TABLE "UserPromoCode" RENAME CONSTRAINT "UserCoupon_couponId_fkey" TO "UserPromoCode_promoCodeId_fkey";
ALTER TABLE "PurchaseItem" RENAME CONSTRAINT "PurchaseItem_couponRedemptionId_fkey" TO "PurchaseItem_promoCodeRedemptionId_fkey";

-- RenameIndexes
ALTER INDEX "Coupon_code_key" RENAME TO "PromoCode_code_key";
ALTER INDEX "Coupon_code_idx" RENAME TO "PromoCode_code_idx";
ALTER INDEX "CouponCourse_courseId_idx" RENAME TO "PromoCodeCourse_courseId_idx";
ALTER INDEX "CouponMockTest_mockTestId_idx" RENAME TO "PromoCodeMockTest_mockTestId_idx";
ALTER INDEX "CouponFlashcard_flashcardId_idx" RENAME TO "PromoCodeFlashcard_flashcardId_idx";
ALTER INDEX "CouponRedemption_couponId_idx" RENAME TO "PromoCodeRedemption_promoCodeId_idx";
ALTER INDEX "CouponRedemption_userId_idx" RENAME TO "PromoCodeRedemption_userId_idx";
ALTER INDEX "UserCoupon_couponId_idx" RENAME TO "UserPromoCode_promoCodeId_idx";
ALTER INDEX "PurchaseItem_couponRedemptionId_key" RENAME TO "PurchaseItem_promoCodeRedemptionId_key";
