import { TCouponRes } from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-coupons/types/coupon.type";
import { TUserCoupon } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import useBaseRequest from "@/hooks/fetching/useBaseRequest";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { TErrorOptions } from "@/types/general.type";
import { currencyFormatter } from "@/utils/currencyFormatter";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { useDisclosure } from "@mantine/hooks";
import { modals } from "@mantine/modals";
import { AssignUserCouponsRequest } from "@repo/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createElement, useCallback, useMemo, useState } from "react";

const useContainer = (userId: string, held: TUserCoupon[]) => {
  const [opened, { open, close }] = useDisclosure(false);
  const [selected, setSelected] = useState<string[]>([]);

  const { data: coupons, isLoading: isLoadingCoupons } = useApiQuery<
    { data: TCouponRes[] },
    TCouponRes[]
  >({
    url: `dashboard/coupon`,
    key: "coupon",
    enabled: opened,
    select: (res) => res?.data,
  });

  /** Coupons the user doesn't already hold. */
  const options = useMemo(() => {
    const heldIds = new Set(held.map((c) => c.id));
    return (coupons ?? [])
      .filter((c) => !heldIds.has(c.id))
      .map((c) => ({
        value: c.id,
        label: `${c.code} — ${
          c.discountType === "PERCENTAGE"
            ? `${c.discountValue}%`
            : currencyFormatter({ value: c.discountValue })
        }${c.isActive ? "" : " (inactive)"}`,
      }));
  }, [coupons, held]);

  const queryClient = useQueryClient();
  const { request } = useBaseRequest();
  const invalidateKeys = [["user-detail", userId]];

  const { mutate: assign, isPending: isAssigning } = useMutationQuery<
    unknown,
    AssignUserCouponsRequest
  >({ url: `dashboard/users/${userId}/coupons`, invalidateKeys });

  const {
    mutate: remove,
    isPending: isRemoving,
    variables: removingId,
  } = useMutation<unknown, TErrorOptions, string>({
    mutationFn: (couponId) =>
      request({
        url: `dashboard/users/${userId}/coupons/${couponId}`,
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
      { couponIds: selected },
      {
        onSuccess: () => {
          showSuccessNoti(`${selected.length} coupon(s) given to user`);
          closeModal();
        },
        onError: (e: TErrorOptions) => showErrorNoti(e.message),
      },
    );
  };

  // Stable so memoized coupon rows don't re-render with the dialog.
  const confirmRemove = useCallback(
    (coupon: TUserCoupon) =>
      modals.openConfirmModal({
        title: "Remove coupon",
        centered: true,
        children: createElement(
          "p",
          { className: "text-sm" },
          `Take coupon ${coupon.code} away from this user? Past redemptions are kept.`,
        ),
        labels: { confirm: "Remove", cancel: "Cancel" },
        confirmProps: { color: "red" },
        onConfirm: () =>
          remove(coupon.id, {
            onSuccess: () => showSuccessNoti("Coupon removed"),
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
    isLoadingCoupons,
    submit,
    isAssigning,
    confirmRemove,
    removingId: isRemoving ? removingId : null,
  };
};

export default useContainer;
