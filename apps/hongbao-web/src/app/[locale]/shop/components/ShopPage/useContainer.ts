"use client";

import useAllCategoryList from "@/hooks/global-data-fetching/useAllCategoryList";
import useShopOverview from "@/app/[locale]/shop/hooks/useShopOverview";
import { useDisclosure } from "@mantine/hooks";
import { useTranslations } from "next-intl";
import { useDeferredValue, useMemo, useState } from "react";
import useShopProducts from "@/app/[locale]/shop/hooks/useShopProducts";
import {
  SHOP_TYPE_META,
  ShopProductType,
  TShopProduct,
} from "@/app/[locale]/shop/types/shop.type";
import { productRating } from "@/app/[locale]/shop/utils/productSignals";

export type ShopTypeFilter = "all" | ShopProductType;
export type ShopSort = "relevance" | "newest" | "rating";

/** `labelKey` is a translation key under `Shop.SortMenu.options`. */
export const SHOP_SORT_OPTIONS: {
  value: ShopSort;
  labelKey: ShopSort;
}[] = [
  { value: "relevance", labelKey: "relevance" },
  { value: "newest", labelKey: "newest" },
  { value: "rating", labelKey: "rating" },
];

/** A removable chip shown above the results for each active filter. */
export type TAppliedFilter = { key: string; label: string; remove: () => void };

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
  const [sort, setSort] = useState<ShopSort>("relevance");
  const [drawerOpened, drawer] = useDisclosure(false);
  const [visibleCount, setVisibleCount] = useState(SHOP_PAGE_SIZE);
  // Type and category are filtered by the API; search and sort stay client-side.
  const { products, isLoading, isFetching } = useShopProducts({
    type,
    categoryId,
  });
  const { categoryOptions } = useAllCategoryList();
  const { typeCounts } = useShopOverview();

  const loadMore = () => setVisibleCount((n) => n + SHOP_PAGE_SIZE);

  const toggleCategory = (id: string) =>
    setCategoryId((prev) => (prev === id ? null : id));

  const clearFilters = () => {
    setType("all");
    setCategoryId(null);
    setSearch("");
  };

  const searched = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return products.filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
  }, [products, deferredSearch]);

  const results = useMemo(() => {
    const sorted = [...searched];
    if (sort === "newest") sorted.sort((a, b) => createdOf(b) - createdOf(a));
    else if (sort === "rating")
      sorted.sort((a, b) => productRating(b.id) - productRating(a.id));
    else sorted.sort((a, b) => a.title.localeCompare(b.title));

    return sorted;
  }, [searched, sort]);

  // A new filter, search or sort starts again from the first page.
  const pageKey = `${type}|${categoryId}|${deferredSearch}|${sort}`;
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
    activeFilterCount,
    drawerOpened,
    openDrawer: drawer.open,
    closeDrawer: drawer.close,
  };
};

export default useContainer;
