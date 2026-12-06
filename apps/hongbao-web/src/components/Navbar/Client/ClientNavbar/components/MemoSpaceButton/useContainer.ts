"use client";

import { buildReviewQueue } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/memo-space/review";
import useMyFlashcards from "@/hooks/global-data-fetching/useMyFlashcards";
import useProfile from "@/hooks/global-data-fetching/useProfile";
import { useEffect, useMemo, useState } from "react";

const RECHECK_MS = 60_000;

/**
 * How many Memo Space cards are due now. "Now" is read after mount and
 * refreshed every minute, so a card whose date passes while the page is open
 * still lights the dot.
 */
const useContainer = () => {
  const { data: user } = useProfile();
  const { cards } = useMyFlashcards();

  const [now, setNow] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), RECHECK_MS);
    return () => window.clearInterval(id);
  }, [cards]);

  const dueCount = useMemo(
    () => (now ? buildReviewQueue(cards, now).length : 0),
    [cards, now],
  );

  return {
    href: user?.id ? `/profile/${user.id}/memo-space` : null,
    dueCount,
  };
};

export default useContainer;
