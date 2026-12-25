import useApiQuery from "@/hooks/fetching/useApiQuery";
import { TPublicBankAccount } from "@/app/[locale]/shop/checkout/components/CheckoutSteps/types/bank-account.type";

/** Accounts users transfer to at checkout; managed in Dashboard > General. */
const usePublicBankAccounts = () => {
  const { data, isLoading, isError } = useApiQuery<
    { data: TPublicBankAccount[] },
    TPublicBankAccount[]
  >({
    url: "bank-accounts",
    isPublic: true,
    key: "public_bank_accounts",
    select: (res) => res?.data,
  });

  return { accounts: data ?? [], isLoading, isError };
};

export default usePublicBankAccounts;
