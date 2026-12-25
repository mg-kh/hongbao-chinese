import { useEditDrawer } from "@/providers/EditDrawerProvider";
import useReviewFormLinks from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useReviewFormLinks";

const useContainer = () => {
  const { open, opened } = useEditDrawer();
  const { data: reviewFormLinks, isLoading } = useReviewFormLinks();

  return { open, opened, reviewFormLinks, isLoading };
};

export default useContainer;
