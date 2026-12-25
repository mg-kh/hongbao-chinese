import useEnrollments, {
  useEnroll,
} from "@/hooks/global-data-fetching/useEnrollments";
import useMySubscription from "@/hooks/global-data-fetching/useMySubscription";
import useProfile from "@/hooks/global-data-fetching/useProfile";
import { usePathname } from "@/i18n/navigation";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { useAuth } from "@clerk/nextjs";
import type { ProductType } from "@repo/shared";
import { useLocale, useTranslations } from "next-intl";

const LEARN_SEGMENT: Record<Exclude<ProductType, "all">, string> = {
  course: "learn",
  "mock-test": "mock-tests",
  flashcard: "flashcards",
};

export type TContentAction = {
  /** Key under `Subscription.Action`. */
  labelKey: "start" | "enroll" | "sign_in" | "awaiting_approval" | "subscribe";
  /** Null when it isn't a link, or while there is nothing to do but wait. */
  href: string | null;
  /** Set instead of `href` when the step happens in place. */
  onClick?: () => void;
  loading?: boolean;
};

/**
 * The next step for one course, mock test or deck: enroll (adds it to My
 * learning), open it once enrolled, sign in (free courses), wait for approval,
 * or pick a plan.
 */
const useContentAction = (
  type: Exclude<ProductType, "all">,
  id: string,
  isFree: boolean,
): TContentAction => {
  const { isSignedIn } = useAuth();
  const { data: profile } = useProfile();
  const { isActive, hasPendingOrder } = useMySubscription();
  const { enrolledIds, isLoading: isLoadingEnrollments } = useEnrollments();
  const { mutate: enroll, isPending: isEnrolling } = useEnroll(type);
  const t = useTranslations("Subscription.Action");
  const locale = useLocale();
  const pathname = usePathname();

  if (isActive || (isFree && isSignedIn)) {
    if (!enrolledIds.has(id)) {
      return {
        labelKey: "enroll",
        href: null,
        onClick: () =>
          enroll(
            { type, id },
            {
              onSuccess: () => showSuccessNoti(t("enrolled")),
              onError: () => showErrorNoti(t("enroll_error")),
            },
          ),
        loading: isLoadingEnrollments || isEnrolling,
      };
    }
    return {
      labelKey: "start",
      href: profile?.id
        ? `/profile/${profile.id}/${LEARN_SEGMENT[type]}/${id}`
        : null,
    };
  }
  if (isFree) {
    return {
      labelKey: "sign_in",
      href: `/sign-in?redirect_url=${encodeURIComponent(`/${locale}${pathname}`)}`,
    };
  }
  if (hasPendingOrder) return { labelKey: "awaiting_approval", href: null };
  return { labelKey: "subscribe", href: "/plans" };
};

export default useContentAction;
