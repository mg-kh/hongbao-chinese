"use client";

import { buildReviewQueue } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/memo-space/review";
import { useMyFlashcardDetail } from "@/hooks/global-data-fetching/useMyFlashcards";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const useContainer = () => {
  const { userId, flashcardId } = useParams();

  // the API only returns the deck when the user has an active subscription.
  const { flashcard, cards, isLoading, isError } = useMyFlashcardDetail(
    String(flashcardId),
  );

  // index of the card open in the dialog, null when it's closed
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // cards ready to review in Memo Space; "now" is read after mount
  const [now, setNow] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
  }, [cards]);
  // rated cards whose review date has passed - marked on their tiles
  const dueIds = useMemo(
    () => new Set(now ? buildReviewQueue(cards, now) : []),
    [cards, now],
  );
  const dueCount = dueIds.size;
  const reviewHref = `/profile/${userId}/memo-space`;

  return {
    userId,
    dueCount,
    dueIds,
    reviewHref,
    flashcard,
    cards,
    isLoading,
    isError,
    activeIndex,
    setActiveIndex,
  };
};

export default useContainer;
