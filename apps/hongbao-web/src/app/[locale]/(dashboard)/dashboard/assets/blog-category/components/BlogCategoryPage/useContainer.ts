import { useEditDrawer } from "@/providers/EditDrawerProvider";
import useBlogCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useBlogCategories";

const useContainer = () => {
  const { open, opened } = useEditDrawer();
  const { data: blogCategories, isLoading } = useBlogCategories();

  return { open, opened, blogCategories, isLoading };
};

export default useContainer;
