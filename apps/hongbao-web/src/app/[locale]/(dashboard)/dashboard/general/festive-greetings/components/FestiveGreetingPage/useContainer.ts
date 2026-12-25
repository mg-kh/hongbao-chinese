import { useEditDrawer } from "@/providers/EditDrawerProvider";
import useFestiveGreetings from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useFestiveGreetings";

const useContainer = () => {
  const { open, opened } = useEditDrawer();
  const { data: festiveGreetings, isLoading } = useFestiveGreetings();

  return { open, opened, festiveGreetings, isLoading };
};

export default useContainer;
