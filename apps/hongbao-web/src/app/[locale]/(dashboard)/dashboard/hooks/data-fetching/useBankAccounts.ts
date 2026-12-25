import useApiQuery from "@/hooks/fetching/useApiQuery";
import { TBankAccountRes } from "@/app/[locale]/(dashboard)/dashboard/general/types/general.type";

const useBankAccounts = () => {
  const { data, isLoading, isFetching } = useApiQuery<
    { data: TBankAccountRes[] },
    TBankAccountRes[]
  >({
    url: "dashboard/general/bank-account",
    key: "bank_account",
    select: (res) => res?.data,
  });

  return { data: data || [], isLoading, isFetching };
};

export default useBankAccounts;
