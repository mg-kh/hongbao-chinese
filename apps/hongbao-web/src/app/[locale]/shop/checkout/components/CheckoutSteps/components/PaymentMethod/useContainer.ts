import useCart from "@/hooks/useCart";
import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import usePublicBankAccounts from "@/app/[locale]/shop/checkout/components/CheckoutSteps/hooks/usePublicBankAccounts";

const useContainer = () => {
  const { control, setValue } = useFormContext();
  const { total } = useCart();
  const { accounts, isLoading, isError } = usePublicBankAccounts();
  const paymentType = useWatch({ control, name: "payment_type" });

  // Default to the first account, and recover if the chosen one was removed.
  useEffect(() => {
    if (!accounts.length) return;
    if (!accounts.some((a) => a.id === paymentType)) {
      setValue("payment_type", accounts[0].id, { shouldValidate: true });
    }
  }, [accounts, paymentType, setValue]);

  return { control, total, accounts, isLoading, isError };
};

export default useContainer;
