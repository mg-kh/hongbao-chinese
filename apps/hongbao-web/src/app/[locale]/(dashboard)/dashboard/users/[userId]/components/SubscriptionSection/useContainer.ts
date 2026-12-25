import { TUserSubscription } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import {
  isAdminGrant,
  isSubscriptionActive,
  subscriptionTimeLeft,
} from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/utils/subscription";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { apiErrorMessage } from "@/utils/apiErrorMessage";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { modals } from "@mantine/modals";
import { createElement } from "react";

const useContainer = (
  userId: string,
  subscription: TUserSubscription | null,
) => {
  const { mutate: revoke, isPending: isRevoking } = useMutationQuery({
    url: `dashboard/users/${userId}/subscription`,
    method: "DELETE",
    invalidateKeys: [["user-detail", userId], ["subscriptions"], ["users"]],
  });

  const confirmRevoke = () =>
    modals.openConfirmModal({
      title: "Revoke subscription",
      centered: true,
      children: createElement(
        "p",
        { className: "text-sm" },
        "This user loses access to all paid content right away. Their orders stay in the history.",
      ),
      labels: { confirm: "Revoke", cancel: "Cancel" },
      confirmProps: { color: "red" },
      onConfirm: () =>
        revoke(
          {},
          {
            onSuccess: () => showSuccessNoti("Subscription revoked"),
            onError: (e) => showErrorNoti(apiErrorMessage(e)),
          },
        ),
    });

  return {
    isActive: isSubscriptionActive(subscription),
    isGranted: !!subscription && isAdminGrant(subscription.orderNo),
    timeLeft: subscription && subscriptionTimeLeft(subscription),
    confirmRevoke,
    isRevoking,
  };
};

export default useContainer;
