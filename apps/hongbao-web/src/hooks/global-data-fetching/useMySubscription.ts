import useApiQuery from "@/hooks/fetching/useApiQuery";
import { useAuth } from "@clerk/nextjs";
import {
  SubscriptionState,
  type MySubscription,
  type SubscriptionAccessError,
} from "@repo/shared";
import { isAxiosError } from "axios";

export const MY_SUBSCRIPTION_KEY = "my-subscription";

const selectData = (res: { data: MySubscription }) => res?.data;

/**
 * The signed-in user's subscription (`subscription/me`). Signed-out visitors
 * get no subscription without a request. The API checks access itself; this
 * only decides what to show.
 */
const useMySubscription = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const { data, isLoading } = useApiQuery<
    { data: MySubscription },
    MySubscription
  >({
    url: "subscription/me",
    key: [MY_SUBSCRIPTION_KEY],
    enabled: !!isSignedIn,
    select: selectData,
    staleTime: 60_000,
  });

  const subscription = isSignedIn ? (data ?? null) : null;

  return {
    subscription,
    isActive: subscription?.state === SubscriptionState.ACTIVE,
    /** An order for a plan is waiting for an admin; no second one is taken. */
    hasPendingOrder: !!subscription?.pendingOrder,
    isLoading: !isLoaded || isLoading,
  };
};

export default useMySubscription;

/** The reason in a 403 from content that needs a subscription, if it is one. */
export const toSubscriptionAccessError = (
  error: unknown,
): SubscriptionAccessError | null => {
  if (!isAxiosError(error) || error.response?.status !== 403) return null;
  const errors = (error.response.data as { errors?: SubscriptionAccessError })
    ?.errors;
  return errors?.code ? errors : null;
};
