import {
  TAccess,
  TGrantableType,
} from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/utils/access";
import useBaseRequest from "@/hooks/fetching/useBaseRequest";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { modals } from "@mantine/modals";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createElement, useCallback, useMemo, useState } from "react";

export type TAccessFilter = "all" | TGrantableType;

const useContainer = (userId: string, accesses: TAccess[]) => {
  const [filter, setFilter] = useState<TAccessFilter>("all");

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: accesses.length };
    for (const a of accesses) if (a.type) c[a.type] = (c[a.type] ?? 0) + 1;
    return c;
  }, [accesses]);

  const visible = useMemo(
    () =>
      filter === "all" ? accesses : accesses.filter((a) => a.type === filter),
    [accesses, filter],
  );

  const queryClient = useQueryClient();
  const { request } = useBaseRequest();
  const {
    mutate: revoke,
    isPending: isRevoking,
    variables: revokingId,
  } = useMutation<unknown, TErrorOptions, string>({
    mutationFn: (enrollmentId) =>
      request({
        url: `dashboard/users/${userId}/enrollments/${enrollmentId}`,
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-detail", userId] });
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
    },
  });

  // Stable so memoized rows only re-render when their own data changes.
  const confirmRevoke = useCallback(
    (access: TAccess) =>
      modals.openConfirmModal({
        title: "Revoke access",
        centered: true,
        children: createElement(
          "p",
          { className: "text-sm" },
          `Remove this user's access to ${access.title}? ` +
            (access.isAdminGrant
              ? "They will lose it right away."
              : "It was purchased - the order stays, but access ends right away."),
        ),
        labels: { confirm: "Revoke", cancel: "Cancel" },
        confirmProps: { color: "red" },
        onConfirm: () =>
          revoke(access.id, {
            onSuccess: () => showSuccessNoti("Access revoked"),
            onError: (e) => showErrorNoti(e.message),
          }),
      }),
    [revoke],
  );

  return {
    filter,
    setFilter,
    counts,
    visible,
    confirmRevoke,
    revokingId: isRevoking ? revokingId : null,
  };
};

export default useContainer;
