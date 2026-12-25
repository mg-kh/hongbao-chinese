import type {
  TShopProduct,
  TShopProductRes,
} from "@/app/[locale]/shop/types/shop.type";
/**
 * Normalises one `shop/*` API product to `TShopProduct`, the shape the listing uses.
 */
export const toShopProduct = (p: TShopProductRes): TShopProduct => ({
  id: p.id,
  type: p.type,
  title: p.title,
  description: p.description ?? "",
  imageUrl: p.imageUrl ?? null,
  level: p.category?.name ?? "",
  createdAt: p.createdAt,
  ...(p.type === "course"
    ? {
        isFree: p.isFree,
        includedAssets: p.includedAssets ?? [],
        detailHref: `/course-detail/${p.id}`,
      }
    : p.type === "mock-test"
      ? {
          testCount: p.testCount,
          detailHref: `/mock-test-detail/${p.id}`,
        }
      : {
          cardCount: p.cardCount,
          detailHref: `/flashcard-detail/${p.id}`,
        }),
});
