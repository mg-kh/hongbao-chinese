"use client";

import useAllCategoryList from "@/hooks/global-data-fetching/useAllCategoryList";
import {
  getSavings,
  getUnitPrice,
  isOnSale,
} from "@/app/[locale]/shop/utils/productPricing";
import useShopOverview from "@/app/[locale]/shop/hooks/useShopOverview";
import { useDisclosure } from "@mantine/hooks";
import { useTranslations } from "next-intl";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import useShopProducts from "@/app/[locale]/shop/hooks/useShopProducts";
import {
  SHOP_TYPE_META,
  ShopProductType,
  TShopProduct,
} from "@/app/[locale]/shop/types/shop.type";
import {
  productRating,
  productSold,
} from "@/app/[locale]/shop/utils/productSignals";

export type ShopTypeFilter = "all" | ShopProductType;
export type ShopSort =
  | "relevance"
  | "savings"
  | "newest"
  | "rating"
  | "top-sales"
  | "price-low"
  | "price-high";

/** `labelKey` is a translation key under `Shop.SortMenu.options`. */
export const SHOP_SORT_OPTIONS: {
  value: ShopSort;
  labelKey:
    | "relevance"
    | "savings"
    | "newest"
    | "rating"
    | "top_sales"
    | "price_low"
    | "price_high";
}[] = [
  { value: "relevance", labelKey: "relevance" },
  { value: "savings", labelKey: "savings" },
  { value: "newest", labelKey: "newest" },
  { value: "rating", labelKey: "rating" },
  { value: "top-sales", labelKey: "top_sales" },
  { value: "price-low", labelKey: "price_low" },
  { value: "price-high", labelKey: "price_high" },
];

/** A removable chip shown above the results for each active filter. */
export type TAppliedFilter = { key: string; label: string; remove: () => void };

const priceOf = (p: TShopProduct) => getUnitPrice(p);
const savingsOf = (p: TShopProduct) => getSavings(p).percent;
const createdOf = (p: TShopProduct) =>
  p.createdAt ? new Date(p.createdAt).getTime() : 0;

/** Cards rendered per "Load more" step. */
export const SHOP_PAGE_SIZE = 24;

const useContainer = (initialType: ShopTypeFilter) => {
  const t = useTranslations("Shop");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  // `initialType` comes from `?type=` (the homepage "See all courses" link).
  const [type, setType] = useState<ShopTypeFilter>(initialType);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [onSale, setOnSale] = useState(false);
  const [sort, setSort] = useState<ShopSort>("relevance");
  const [drawerOpened, drawer] = useDisclosure(false);
  const [visibleCount, setVisibleCount] = useState(SHOP_PAGE_SIZE);
  // Top of the results, scrolled to by the flash sale's "Shop all deals".
  const resultsRef = useRef<HTMLDivElement>(null);

  // Type and category are filtered by the API; search and sort stay client-side.
  const { products, isLoading, isFetching } = useShopProducts({
    type,
    categoryId,
  });
  const { categoryOptions } = useAllCategoryList();
  const { typeCounts } = useShopOverview();

  const toggleOnSale = () => setOnSale((prev) => !prev);

  const showAllDeals = () => {
    setOnSale(true);
    setSort("savings");
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const loadMore = () => setVisibleCount((n) => n + SHOP_PAGE_SIZE);

  const toggleCategory = (id: string) =>
    setCategoryId((prev) => (prev === id ? null : id));

  const clearFilters = () => {
    setType("all");
    setCategoryId(null);
    setOnSale(false);
    setSearch("");
  };

  const searched = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return products.filter(
      (p) =>
        (!onSale || isOnSale(p)) &&
        (!q ||
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)),
    );
  }, [products, deferredSearch, onSale]);

  // Deals in the current type/category, for the "On sale" filter's count.
  const saleCount = useMemo(() => products.filter(isOnSale).length, [products]);

  const results = useMemo(() => {
    const sorted = [...searched];
    if (sort === "price-low") sorted.sort((a, b) => priceOf(a) - priceOf(b));
    else if (sort === "price-high")
      sorted.sort((a, b) => priceOf(b) - priceOf(a));
    else if (sort === "savings")
      sorted.sort(
        (a, b) => savingsOf(b) - savingsOf(a) || priceOf(a) - priceOf(b),
      );
    else if (sort === "newest")
      sorted.sort((a, b) => createdOf(b) - createdOf(a));
    else if (sort === "rating")
      sorted.sort(
        (a, b) =>
          productRating(b.id) - productRating(a.id) ||
          productSold(b.id) - productSold(a.id),
      );
    else if (sort === "top-sales")
      sorted.sort((a, b) => productSold(b.id) - productSold(a.id));
    else
      sorted.sort(
        (a, b) => savingsOf(b) - savingsOf(a) || a.title.localeCompare(b.title),
      );

    return sorted;
  }, [searched, sort]);

  // A new filter, search or sort starts again from the first page.
  const pageKey = `${type}|${categoryId}|${onSale}|${deferredSearch}|${sort}`;
  const [prevPageKey, setPrevPageKey] = useState(pageKey);
  if (pageKey !== prevPageKey) {
    setPrevPageKey(pageKey);
    setVisibleCount(SHOP_PAGE_SIZE);
  }
  const visibleResults = results.slice(0, visibleCount);

  const appliedFilters: TAppliedFilter[] = [];
  if (search.trim())
    appliedFilters.push({
      key: "search",
      label: `"${search.trim()}"`,
      remove: () => setSearch(""),
    });
  if (type !== "all")
    appliedFilters.push({
      key: "type",
      label: t(`Types.${SHOP_TYPE_META[type as ShopProductType].pluralKey}`),
      remove: () => setType("all"),
    });
  if (onSale)
    appliedFilters.push({
      key: "on-sale",
      label: t("ResultsToolbar.on_sale_chip"),
      remove: () => setOnSale(false),
    });
  if (categoryId)
    appliedFilters.push({
      key: "category",
      label:
        categoryOptions.find((o) => o.value === categoryId)?.label ??
        t("Filters.level"),
      remove: () => setCategoryId(null),
    });

  // Sort is not a filter, so it isn't counted or cleared with the chips.
  const activeFilterCount = appliedFilters.length;

  return {
    // First load shows skeletons; a refetch keeps the old grid, dimmed.
    isLoading: isLoading && products.length === 0,
    isRefreshing: isFetching && !isLoading,
    onSale,
    toggleOnSale,
    saleCount,
    typeCounts,
    search,
    setSearch,
    type,
    setType,
    categoryId,
    toggleCategory,
    sort,
    setSort,
    clearFilters,
    categoryOptions,
    appliedFilters,
    results: visibleResults,
    total: results.length,
    shownCount: visibleResults.length,
    loadMore,
    showAllDeals,
    resultsRef,
    activeFilterCount,
    drawerOpened,
    openDrawer: drawer.open,
    closeDrawer: drawer.close,
  };
};

export default useContainer;
