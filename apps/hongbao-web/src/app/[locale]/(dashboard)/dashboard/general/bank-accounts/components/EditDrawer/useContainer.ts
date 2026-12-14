import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useCheckIsvalidSubmitButton from "@/hooks/useCheckIsvalidSubmitButton";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import useBankAccounts from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useBankAccounts";
import {
  bankAccountFormSchema,
  TBankAccountFormField,
} from "@/app/[locale]/(dashboard)/dashboard/general/bank-accounts/components/EditDrawer/schema";

// The checkout page reads the public list.
const INVALIDATE_KEYS = ["bank_account", "public_bank_accounts"];

const useContainer = () => {
  const { close, currentId } = useEditDrawer();
  const form = useForm<TBankAccountFormField>({
    mode: "onChange",
    resolver: zodResolver(bankAccountFormSchema),
    defaultValues: {
      bankName: "",
      accountName: "",
      accountNumber: "",
      qrImageUrl: null,
      note: "",
      isActive: true,
      sortOrder: 0,
    },
  });
  const { handleSubmit, reset } = form;

  // The list already holds every field the form needs.
  const { data: bankAccounts, isLoading: isFetching } = useBankAccounts();
  const detail = currentId
    ? bankAccounts.find((b) => b.id === currentId)
    : undefined;

  const { mutate: save, isPending } = useMutationQuery({
    url: currentId
      ? `dashboard/general/bank-account/${currentId}`
      : "dashboard/general/bank-account",
    method: currentId ? "patch" : "post",
    invalidateKeys: INVALIDATE_KEYS,
  });
  const { mutate: deleteItem, isPending: isDeletePending } = useMutationQuery({
    url: `dashboard/general/bank-account/${currentId}`,
    method: "delete",
    invalidateKeys: INVALIDATE_KEYS,
  });

  const handleFormSubmit = handleSubmit((data) => {
    save(
      { ...data, note: data.note || null },
      {
        onSuccess: () => {
          showSuccessNoti();
          close();
        },
        onError: (e: TErrorOptions) => showErrorNoti(e.message),
      },
    );
  });

  const handleDelete = (cb: () => void) => {
    deleteItem(
      {},
      {
        onSuccess: () => {
          showSuccessNoti();
          cb();
          close();
        },
        onError: (e: TErrorOptions) => {
          showErrorNoti(e.message);
          cb();
        },
      },
    );
  };

  useEffect(() => {
    if (currentId && detail) {
      reset({
        bankName: detail.bankName,
        accountName: detail.accountName,
        accountNumber: detail.accountNumber,
        qrImageUrl: detail.qrImageUrl,
        note: detail.note ?? "",
        isActive: detail.isActive,
        sortOrder: detail.sortOrder,
      });
    }
  }, [detail, reset, currentId]);

  const { isValid } = useCheckIsvalidSubmitButton({ form, isPending });

  return {
    form,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
  };
};

export default useContainer;
