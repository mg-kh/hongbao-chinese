import { TPromoCodeRes } from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/types/promo-code.type";
import { TUserPromoCode } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import useBaseRequest from "@/hooks/fetching/useBaseRequest";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { TErrorOptions } from "@/types/general.type";
import { currencyFormatter } from "@/utils/currencyFormatter";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { useDisclosure } from "@mantine/hooks";
import { modals } from "@mantine/modals";
import { AssignUserPromoCodesRequest } from "@repo/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createElement, useCallback, useMemo, useState } from "react";

const useContainer = (userId: string, held: TUserPromoCode[]) => {
  const [opened, { open, close }] = useDisclosure(false);
  const [selected, setSelected] = useState<string[]>([]);

  const { data: promoCodes, isLoading: isLoadingPromoCodes } = useApiQuery<
    { data: TPromoCodeRes[] },
    TPromoCodeRes[]
  >({
    url: `dashboard/promo-code`,
    key: "promoCode",
    enabled: opened,
    select: (res) => res?.data,
  });

  /** Promo codes the user doesn't already hold. */
  const options = useMemo(() => {
    const heldIds = new Set(held.map((c) => c.id));
    return (promoCodes ?? [])
      .filter((c) => !heldIds.has(c.id))
      .map((c) => ({
        value: c.id,
        label: `${c.code} — ${
          c.discountType === "PERCENTAGE"
            ? `${c.discountValue}%`
            : currencyFormatter({ value: c.discountValue })
        }${c.isActive ? "" : " (inactive)"}`,
      }));
  }, [promoCodes, held]);

  const queryClient = useQueryClient();
  const { request } = useBaseRequest();
  const invalidateKeys = [["user-detail", userId]];

  const { mutate: assign, isPending: isAssigning } = useMutationQuery<
    unknown,
    AssignUserPromoCodesRequest
  >({ url: `dashboard/users/${userId}/promo-codes`, invalidateKeys });

  const {
    mutate: remove,
    isPending: isRemoving,
    variables: removingId,
  } = useMutation<unknown, TErrorOptions, string>({
    mutationFn: (promoCodeId) =>
      request({
        url: `dashboard/users/${userId}/promo-codes/${promoCodeId}`,
        method: "DELETE",
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["user-detail", userId] }),
  });

  const closeModal = () => {
    setSelected([]);
    close();
  };

  const submit = () => {
    if (!selected.length) return;
    assign(
      { promoCodeIds: selected },
      {
        onSuccess: () => {
          showSuccessNoti(`${selected.length} promo code(s) given to user`);
          closeModal();
        },
        onError: (e: TErrorOptions) => showErrorNoti(e.message),
      },
    );
  };

  // Stable so memoized promo code rows don't re-render with the dialog.
  const confirmRemove = useCallback(
    (promoCode: TUserPromoCode) =>
      modals.openConfirmModal({
        title: "Remove promo code",
        centered: true,
        children: createElement(
          "p",
          { className: "text-sm" },
          `Take promo code ${promoCode.code} away from this user? Past redemptions are kept.`,
        ),
        labels: { confirm: "Remove", cancel: "Cancel" },
        confirmProps: { color: "red" },
        onConfirm: () =>
          remove(promoCode.id, {
            onSuccess: () => showSuccessNoti("Promo code removed"),
            onError: (e) => showErrorNoti(e.message),
          }),
      }),
    [remove],
  );

  return {
    opened,
    open,
    closeModal,
    selected,
    setSelected,
    options,
    isLoadingPromoCodes,
    submit,
    isAssigning,
    confirmRemove,
    removingId: isRemoving ? removingId : null,
  };
};

export default useContainer;
