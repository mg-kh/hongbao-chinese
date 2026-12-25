"use client";

import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useRouter } from "@/i18n/navigation";
import { TReelCategory, TReelListItem } from "@/types/reel.type";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

const STALE_TIME = 5 * 60 * 1000;
/** Series in the numbered "Trending" row. */
const TRENDING_COUNT = 10;

const useContainer = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryId = searchParams.get("category") ?? undefined;

  const { data: categories = [] } = useApiQuery<
    { data: TReelCategory[] },
    TReelCategory[]
  >({
    url: "reels/categories",
    isPublic: true,
    key: ["public_reels", "categories"],
    select: (res) => res?.data,
    staleTime: STALE_TIME,
  });

  const {
    data: series = [],
    isLoading,
    isError,
    refetch,
  } = useApiQuery<{ data: TReelListItem[] }, TReelListItem[]>({
    url: "reels",
    isPublic: true,
    key: ["public_reels", "list", categoryId ?? "all"],
    params: categoryId ? { categoryId } : undefined,
    select: (res) => res?.data,
    staleTime: STALE_TIME,
  });

  // Most watched first; only worth a row once there is something to rank.
  const trending = useMemo(
    () =>
      [...series]
        .filter((s) => s.viewCount > 0)
        .sort((a, b) => b.viewCount - a.viewCount)
        .slice(0, TRENDING_COUNT),
    [series],
  );
  const featured = trending[0] ?? series[0];

  const selectCategory = (id?: string) =>
    router.replace(
      { pathname: "/reels", query: id ? { category: id } : {} },
      { scroll: false },
    );

  return {
    categories,
    categoryId,
    categoryName: categories.find((c) => c.id === categoryId)?.name,
    series,
    trending: trending.length >= 3 ? trending : [],
    featured,
    isLoading,
    isError,
    refetch,
    selectCategory,
  };
};

export default useContainer;
