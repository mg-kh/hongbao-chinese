"use client";

import { formatInterval } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/memo-space/review";
import type { TCard } from "@/hooks/global-data-fetching/useMyFlashcards";
import useReviewCard from "@/hooks/global-data-fetching/useReviewCard";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { useMediaQuery } from "@mantine/hooks";
import {
  CARD_REVIEW_RATINGS,
  newCardSchedule,
  nextReviewInterval,
  type TCardReviewRating,
} from "@repo/shared";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

interface Params {
  card: TCard | null;
  onClose: () => void;
  onOpenMap: (cardId: string) => void;
}

/**
 * Rating from the meaning dialog: saves Again / Hard / Good / Easy to Memo
 * Space, confirms when the card comes back and closes. Keys 1-4 rate.
 */
const useContainer = ({ card, onClose, onOpenMap }: Params) => {
  const t = useTranslations("Profile.FlashMap.Detail");
  const tMemo = useTranslations("Profile.MemoSpace");
  const isMobile = useMediaQuery("(max-width: 40em)") ?? false;
  const { mutate: saveReview } = useReviewCard();
  const isOpen = card !== null;

  const rate = (rating: TCardReviewRating) => {
    if (!card) return;
    const days = nextReviewInterval(card.review ?? newCardSchedule(), rating);
    const message =
      days <= 0
        ? t("rated_now", { word: card.cnWord })
        : t("rated", {
            word: card.cnWord,
            when: formatInterval(days, (key, values) =>
              tMemo(`interval.${key}`, values),
            ),
          });
    saveReview(
      { cardId: card.id, rating },
      {
        onSuccess: () => showSuccessNoti(message),
        onError: () => showErrorNoti(tMemo("save_error")),
      },
    );
    onClose();
  };

  // read through a ref so the key listener is bound once per opening, not
  // on every render or cache update
  const rateRef = useRef(rate);
  useEffect(() => {
    rateRef.current = rate;
  });
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable='true']")) return;
      const idx = ["1", "2", "3", "4"].indexOf(e.key);
      if (idx !== -1) rateRef.current(CARD_REVIEW_RATINGS[idx]);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return {
    isMobile,
    isOpen,
    rate,
    openMap: () => card && onOpenMap(card.id),
  };
};

export default useContainer;
