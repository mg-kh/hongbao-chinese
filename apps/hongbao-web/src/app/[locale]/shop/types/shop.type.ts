import type { ProductType } from "@repo/shared";

export type ShopProductType = Exclude<ProductType, "all">;

/** Shared fields of every item returned by `shop/all-products`. */
type TShopProductResBase = {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  createdAt: string;
  category: {
    id: string;
    name: string;
  } | null;
};

export type TShopProductRes =
  | (TShopProductResBase & {
      type: "course";
      isFree: boolean;
      includedAssets: string[];
    })
  | (TShopProductResBase & {
      type: "mock-test";
      testCount: number;
    })
  | (TShopProductResBase & {
      type: "flashcard";
      /** Number of cards in the deck. */
      cardCount: number;
    });

export type TShopOverviewRes = {
  productCount: number;
  courseCount: number;
  mockTestCount: number;
  flashcardCount: number;
};

export type TShopProduct = {
  id: string;
  type: ShopProductType;
  title: string;
  description: string;
  /** "HSK 1" … "HSK 5" - empty string when the product isn't tied to a level. */
  level: string;
  /** Cover image; cards fall back to a gradient tile without one. */
  imageUrl?: string | null;
  isFree?: boolean;
  includedAssets?: string[];
  /** Number of tests bundled in a mock-test product. */
  testCount?: number;
  /** Number of cards in a flashcard deck. */
  cardCount?: number;
  /** ISO time the product was published - drives the "Newest" sort. */
  createdAt?: string;
  /** Detail page link - `/course-detail/:id`, `/mock-test-detail/:id` or `/flashcard-detail/:id`. */
  detailHref?: string;
};

/**
 * Translation keys (under `Shop.Types`) for each product type's singular and
 * plural label.
 */
export const SHOP_TYPE_META: Record<
  ShopProductType,
  {
    labelKey: "course" | "mock_test" | "flashcard";
    pluralKey: "courses" | "mock_tests" | "flashcards";
  }
> = {
  course: { labelKey: "course", pluralKey: "courses" },
  "mock-test": { labelKey: "mock_test", pluralKey: "mock_tests" },
  flashcard: { labelKey: "flashcard", pluralKey: "flashcards" },
};
