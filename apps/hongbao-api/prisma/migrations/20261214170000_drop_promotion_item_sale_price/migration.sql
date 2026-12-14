-- Per-product sale price overrides are dropped: every product in a promotion
-- is priced by the promotion's own percent / amount off.
ALTER TABLE "PromotionItem" DROP CONSTRAINT "PromotionItem_sale_price_check";

ALTER TABLE "PromotionItem" DROP COLUMN "salePrice";
