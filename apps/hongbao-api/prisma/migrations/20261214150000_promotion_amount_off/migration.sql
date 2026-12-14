-- The second promotion type takes an amount off the list price instead of
-- setting a sale price. Existing rows keep their value, now read as "MMK off".
ALTER TABLE "Promotion" DROP CONSTRAINT "Promotion_discount_value_check";

ALTER TYPE "PromotionType" RENAME VALUE 'SALE_PRICE' TO 'AMOUNT_OFF';

ALTER TABLE "Promotion" ADD CONSTRAINT "Promotion_discount_value_check" CHECK (
  ("discountType" = 'PERCENTAGE' AND "discountValue" BETWEEN 1 AND 99)
  OR ("discountType" = 'AMOUNT_OFF' AND "discountValue" >= 1)
);
