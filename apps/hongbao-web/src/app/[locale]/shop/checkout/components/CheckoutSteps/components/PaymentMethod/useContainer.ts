import usePlanCheckout from "@/app/[locale]/shop/checkout/hooks/usePlanCheckout";
import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import usePublicBankAccounts from "@/app/[locale]/shop/checkout/components/CheckoutSteps/hooks/usePublicBankAccounts";

const useContainer = () => {
  const { control, setValue } = useFormContext();
  const { total } = usePlanCheckout();
  const { accounts, isLoading, isError } = usePublicBankAccounts();
  const bankAccountId = useWatch({ control, name: "bank_account_id" });

  // Default to the first account, and recover if the chosen one was removed.
  useEffect(() => {
    if (!accounts.length) return;
    if (!accounts.some((a) => a.id === bankAccountId)) {
      setValue("bank_account_id", accounts[0].id, { shouldValidate: true });
    }
  }, [accounts, bankAccountId, setValue]);

  return { control, total, accounts, isLoading, isError };
};

export default useContainer;
