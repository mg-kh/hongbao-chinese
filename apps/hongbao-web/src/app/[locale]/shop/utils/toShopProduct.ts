import type {
  TShopProduct,
  TShopProductRes,
} from "@/app/[locale]/shop/types/shop.type";
import {
  promotionFields,
  toMonthlyPrice,
} from "@/app/[locale]/shop/utils/productPricing";

/**
 * Normalises one `shop/*` API product to `TShopProduct`, the single shape the
 * listing, flash sales, cart and checkout use.
 */
export const toShopProduct = (p: TShopProductRes): TShopProduct => ({
  id: p.id,
  type: p.type,
  title: p.title,
  description: p.description ?? "",
  imageUrl: p.imageUrl ?? null,
  level: p.category?.name ?? "",
  createdAt: p.createdAt,
  // The API price covers `perTime` months; the store sells by the month.
  price: toMonthlyPrice(p.price, p.perTime),
  discount: p.discount ?? 0,
  // A live promotion's sale price wins over `discount`.
  ...(p.promotion &&
    promotionFields(
      p.type === "course" && p.isFree ? 0 : p.price,
      p.type === "flashcard" ? null : p.perTime,
      p.promotion,
    )),
  ...(p.type === "course"
    ? {
        isFree: p.isFree,
        includedAssets: p.includedAssets ?? [],
        detailHref: `/course-detail/${p.id}`,
      }
    : p.type === "mock-test"
      ? {
          isFree: p.price === 0,
          testCount: p.testCount,
          detailHref: `/mock-test-detail/${p.id}`,
        }
      : {
          isFree: p.price === 0,
          cardCount: p.cardCount,
          lifetime: true,
          detailHref: `/flashcard-detail/${p.id}`,
        }),
});
