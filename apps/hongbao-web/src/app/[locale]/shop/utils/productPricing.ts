import {
  promotionPrice,
  PromotionType,
  type ProductPromotion,
} from "@repo/shared";
import calculateDiscountPrice from "@/utils/calculateDiscountPrice";
import type { TShopProduct } from "@/app/[locale]/shop/types/shop.type";

/** The API prices a `perTime` period; the store sells by the month. */
export const toMonthlyPrice = (periodPrice: number, perTime?: number | null) =>
  perTime && perTime > 1 ? Math.round(periodPrice / perTime) : periodPrice;

/**
 * Promotion fields for a `TShopProduct`, from the API's list price and live
 * promotion. The promotion applies to every month bought (1,000 off saves
 * 1,000 a month), so it is taken off the monthly price, not the API's
 * `perTime` period price. Rounded the same way as the API's checkout, so the
 * cart total matches what the order is charged.
 */
export const promotionFields = (
  periodPrice: number,
  perTime: number | null | undefined,
  promotion: ProductPromotion | null | undefined,
): Pick<TShopProduct, "discount" | "salePrice" | "promotion"> => {
  const unitPrice = toMonthlyPrice(periodPrice, perTime);
  const salePrice = promotion ? promotionPrice(unitPrice, promotion) : unitPrice;
  if (!promotion || unitPrice <= 0 || salePrice >= unitPrice) {
    return { discount: 0, salePrice: undefined, promotion: undefined };
  }
  return {
    // Badge only, and only for percent-off promotions: an amount off shows
    // the struck-through price but no "-N%" tag.
    discount:
      promotion.discountType === PromotionType.PERCENTAGE
        ? promotion.discountValue
        : 0,
    salePrice,
    promotion: { name: promotion.name, endsAt: promotion.endsAt },
  };
};

/** What one unit (a month, or a lifetime product) of `product` costs now. */
export const getUnitPrice = (
  product: Pick<TShopProduct, "price" | "discount" | "salePrice" | "isFree">,
) => {
  if (product.isFree) return 0;
  return (
    product.salePrice ?? calculateDiscountPrice(product.price, product.discount)
  );
};

/**
 * What a unit of `product` saves right now, from a promotion or a plain
 * discount: `amount` in MMK and `percent` of the list price (0 when none).
 * Works for amount-off promotions too, which carry no `discount` badge.
 */
export const getSavings = (
  product: Pick<TShopProduct, "price" | "discount" | "salePrice" | "isFree">,
) => {
  if (product.isFree || product.price <= 0) return { amount: 0, percent: 0 };
  const amount = Math.max(0, product.price - getUnitPrice(product));
  return { amount, percent: Math.round((amount / product.price) * 100) };
};

/** Whether `product` is cheaper than its list price right now. */
export const isOnSale = (
  product: Pick<TShopProduct, "price" | "discount" | "salePrice" | "isFree">,
) => getSavings(product).amount > 0;
