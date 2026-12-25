import { useEditDrawer } from "@/providers/EditDrawerProvider";
import useFaqs from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useFaqs";

const useContainer = () => {
  const { open, opened } = useEditDrawer();
  const { data: faqs, isLoading } = useFaqs();

  return { open, opened, faqs, isLoading };
};

export default useContainer;
