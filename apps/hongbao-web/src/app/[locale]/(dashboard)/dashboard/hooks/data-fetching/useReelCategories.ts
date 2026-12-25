import useApiQuery from "@/hooks/fetching/useApiQuery";
import { map } from "lodash";
import { useMemo } from "react";
import { TReelCategoryRes } from "@/app/[locale]/(dashboard)/dashboard/assets/reels/types/reel.type";

const useReelCategories = () => {
  const { data, isLoading, isFetching } = useApiQuery<
    { data: TReelCategoryRes[] },
    TReelCategoryRes[]
  >({
    url: "dashboard/reel-category",
    key: "reel_category",
    select: (res) => res?.data,
    // Every category mutation invalidates this key.
    staleTime: 5 * 60 * 1000,
  });

  const reelCategoryDropdownData = useMemo(
    () => map(data, (c) => ({ label: c.name, value: c.id })),
    [data],
  );

  return {
    data: data || [],
    reelCategoryDropdownData,
    isLoading,
    isFetching,
  };
};

export default useReelCategories;
