import useShopProducts from "@/app/[locale]/shop/hooks/useShopProducts";
import {
  ShopProductType,
  TShopProduct,
} from "@/app/[locale]/shop/types/shop.type";
import { useMemo } from "react";

const MAX_ITEMS = 3;
const TYPES: ShopProductType[] = ["course", "mock-test", "flashcard"];

const shuffle = <T>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * One random product of each type (course, mock test, flashcard), topped up
 * with other random products when a type has none - at most `MAX_ITEMS`.
 */
const pickRandom = (products: TShopProduct[]): TShopProduct[] => {
  const shuffled = shuffle(products);
  const picked = TYPES.map((type) =>
    shuffled.find((p) => p.type === type),
  ).filter((p): p is TShopProduct => !!p);

  for (const p of shuffled) {
    if (picked.length >= MAX_ITEMS) break;
    if (!picked.includes(p)) picked.push(p);
  }
  return picked.slice(0, MAX_ITEMS);
};

const useContainer = () => {
  const { products, isLoading } = useShopProducts({
    type: "all",
    categoryId: null,
  });
  // Products are fetched client-side only (empty during SSR), so picking here
  // can't cause a hydration mismatch. Re-picks only when the list changes.
  const items = useMemo(() => pickRandom(products), [products]);

  return {
    items,
    isLoading,
  };
};

export default useContainer;
