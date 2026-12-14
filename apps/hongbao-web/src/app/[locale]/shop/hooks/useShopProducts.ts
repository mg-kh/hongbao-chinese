import useApiQuery from "@/hooks/fetching/useApiQuery";
import { keepPreviousData } from "@tanstack/react-query";
import { toShopProduct } from "@/app/[locale]/shop/utils/toShopProduct";
import { useMemo } from "react";
import {
  ShopProductType,
  TShopProduct,
  TShopProductRes,
} from "@/app/[locale]/shop/types/shop.type";

type Filters = {
  type: "all" | ShopProductType;
  /** Category (HSK level) id - `null` for every category. */
  categoryId: string | null;
};

/**
 * The storefront catalogue: courses, mock tests and flashcard decks from the `shop/all-products`
 * API, normalised to `TShopProduct` so the listing, cart, and checkout only deal
 * with one shape. Type and category are filtered server-side.
 */
const useShopProducts = ({ type, categoryId }: Filters) => {
  const {
    data: productRes,
    isLoading,
    isFetching,
  } = useApiQuery<{ data: TShopProductRes[] }, TShopProductRes[]>({
    url: `shop/all-products`,
    params: { type, ...(categoryId ? { categoryId } : {}) },
    select: (data) => data?.data,
    // Keep showing the previous result while a new filter loads.
    placeholderData: keepPreviousData,
  });

  const products = useMemo<TShopProduct[]>(
    () => (productRes ?? []).map(toShopProduct),
    [productRes],
  );

  return { products, isLoading, isFetching };
};

export default useShopProducts;
