import { useEditDrawer } from "@/providers/EditDrawerProvider";
import useReelCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useReelCategories";

const useContainer = () => {
  const { open, opened } = useEditDrawer();
  const { data: reelCategories, isLoading } = useReelCategories();

  return { open, opened, reelCategories, isLoading };
};

export default useContainer;
