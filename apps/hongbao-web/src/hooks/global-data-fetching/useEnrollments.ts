import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { CARD_DUE_DATES_KEY } from "@/hooks/global-data-fetching/useCardDueDates";
import { MY_FLASHCARDS_KEY } from "@/hooks/global-data-fetching/useMyFlashcards";
import { MY_SUBSCRIPTION_KEY } from "@/hooks/global-data-fetching/useMySubscription";
import { useAuth } from "@clerk/nextjs";
import type { EnrollRequest } from "@repo/shared";
import { useMemo } from "react";

/** Ids of everything the user added to My learning (`subscription/enrollments`). */
const useEnrollments = () => {
  const { isSignedIn } = useAuth();
  const { data, isLoading } = useApiQuery<{ data: string[] }, string[]>({
    url: "subscription/enrollments",
    key: [MY_SUBSCRIPTION_KEY, "enrollments"],
    enabled: !!isSignedIn,
    select: (res) => res?.data,
    staleTime: 60_000,
  });
  const enrolledIds = useMemo(() => new Set(data ?? []), [data]);

  return { enrolledIds, isLoading };
};

export default useEnrollments;

/**
 * Adds one course, mock test or deck to My learning. Pending until the lists
 * that show it are fresh; decks also feed Flash Map and Memo Space.
 */
export const useEnroll = (type: EnrollRequest["type"]) =>
  useMutationQuery<unknown, EnrollRequest>({
    url: "subscription/enrollments",
    invalidateKeys: [
      [MY_SUBSCRIPTION_KEY],
      ...(type === "flashcard" ? [MY_FLASHCARDS_KEY, CARD_DUE_DATES_KEY] : []),
    ],
  });
