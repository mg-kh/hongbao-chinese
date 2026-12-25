import { useEditDrawer } from "@/providers/EditDrawerProvider";
import useBankAccounts from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useBankAccounts";

const useContainer = () => {
  const { open, opened } = useEditDrawer();
  const { data: bankAccounts, isLoading } = useBankAccounts();

  return { open, opened, bankAccounts, isLoading };
};

export default useContainer;
