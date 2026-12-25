"use client";

import useCardDueDates from "@/hooks/global-data-fetching/useCardDueDates";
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
  const { dueDates } = useCardDueDates();

  const [now, setNow] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), RECHECK_MS);
    return () => window.clearInterval(id);
  }, [dueDates]);

  const dueCount = useMemo(
    () =>
      now
        ? dueDates.filter((d) => new Date(d.dueAt).getTime() <= now).length
        : 0,
    [dueDates, now],
  );

  return {
    href: user?.id ? `/profile/${user.id}/memo-space` : null,
    dueCount,
  };
};

export default useContainer;
