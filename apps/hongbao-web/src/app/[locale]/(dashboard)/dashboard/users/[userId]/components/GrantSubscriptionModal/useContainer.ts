import { TUserSubscription } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import { isSubscriptionActive } from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/utils/subscription";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { apiErrorMessage } from "@/utils/apiErrorMessage";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import {
  addSubscriptionMonths,
  type GrantSubscriptionRequest,
} from "@repo/shared";
import { useState } from "react";

const useContainer = ({
  userId,
  subscription,
  onClose,
}: {
  userId: string;
  subscription: TUserSubscription | null;
  onClose: () => void;
}) => {
  const [months, setMonths] = useState(1);

  // Mirrors the API: time stacks on what is left, else starts now.
  const currentEnd =
    subscription && isSubscriptionActive(subscription)
      ? new Date(subscription.expiredAt)
      : null;
  const newEnd = addSubscriptionMonths(currentEnd ?? new Date(), months);

  const { mutate, isPending } = useMutationQuery<
    unknown,
    GrantSubscriptionRequest
  >({
    url: `dashboard/users/${userId}/subscription`,
    invalidateKeys: [["user-detail", userId], ["subscriptions"], ["users"]],
  });

  const submit = () =>
    mutate(
      { months },
      {
        onSuccess: () => {
          showSuccessNoti("Subscription granted");
          onClose();
        },
        onError: (e) => showErrorNoti(apiErrorMessage(e)),
      },
    );

  return { months, setMonths, currentEnd, newEnd, submit, isPending };
};

export default useContainer;
