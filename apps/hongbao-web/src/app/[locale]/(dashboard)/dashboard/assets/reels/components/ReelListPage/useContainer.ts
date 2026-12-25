import { REEL_DETAIL } from "@/constants/DashboardRoutes";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useRouter } from "@/i18n/navigation";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import useReelCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useReelCategories";
import { TDashboardReel } from "@/app/[locale]/(dashboard)/dashboard/assets/reels/types/reel.type";

const useContainer = () => {
  const router = useRouter();
  const { open, opened } = useEditDrawer();
  // Links (e.g. from a category's drawer) can open the list pre-filtered.
  const searchParams = useSearchParams();
  const [categoryId, setCategoryId] = useState<string | null>(
    searchParams.get("categoryId"),
  );
  const { reelCategoryDropdownData, isLoading: isCategoriesLoading } =
    useReelCategories();

  const params = categoryId ? { categoryId } : {};
  const { data, isLoading, isFetching } = useApiQuery<
    { data: TDashboardReel[] },
    TDashboardReel[]
  >({
    url: "dashboard/reel",
    key: ["reel", "list", params],
    params,
    select: (res) => res?.data,
    placeholderData: (prev) => prev,
  });

  const openDetail = (reelId: string) => router.push(REEL_DETAIL(reelId));

  return {
    reels: data ?? [],
    isLoading,
    isFetching,
    opened,
    openCreate: () => open(),
    openDetail,
    categoryId,
    setCategoryId,
    reelCategoryDropdownData,
    isCategoriesLoading,
  };
};

export default useContainer;
