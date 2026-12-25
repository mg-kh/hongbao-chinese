import { useEditDrawer } from "@/providers/EditDrawerProvider";
import useSubscriptionPlans from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useSubscriptionPlans";

const useContainer = () => {
  const { open, opened } = useEditDrawer();
  const { data: plans, isLoading } = useSubscriptionPlans();

  return { open, opened, plans, isLoading };
};

export default useContainer;
