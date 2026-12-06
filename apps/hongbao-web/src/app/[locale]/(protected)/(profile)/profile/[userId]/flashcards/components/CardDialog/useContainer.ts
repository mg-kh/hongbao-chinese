"use client";

import type { TCard } from "@/hooks/global-data-fetching/useMyFlashcards";
import useReviewCard from "@/hooks/global-data-fetching/useReviewCard";
import { showErrorNoti } from "@/utils/notifications-helper";
import { useMediaQuery } from "@mantine/hooks";
import { CARD_REVIEW_RATINGS, type TCardReviewRating } from "@repo/shared";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

interface Params {
  cards: TCard[];
  userId: string;
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

const useContainer = ({ cards, index, onIndexChange }: Params) => {
  const t = useTranslations("Profile.MemoSpace");
  const { mutate: saveReview } = useReviewCard();

  // Tailwind `sm` breakpoint - fullscreen sheet on phones, centered modal above.
  const isMobile = useMediaQuery("(max-width: 40em)");

  const card = index !== null ? (cards[index] ?? null) : null;
  const isOpen = card !== null;
  const total = cards.length;
  const position = index !== null ? index + 1 : 0;
  const progress = total > 0 ? (position / total) * 100 : 0;
  const prevCard = index !== null && index > 0 ? cards[index - 1] : null;
  const nextCard =
    index !== null && index < total - 1 ? cards[index + 1] : null;

  const close = () => onIndexChange(null);
  const goPrev = () => {
    if (index !== null && index > 0) onIndexChange(index - 1);
  };
  const goNext = () => {
    if (index !== null && index < total - 1) onIndexChange(index + 1);
  };

  // front/back: remembers WHICH card was revealed, so moving to another card
  // shows its front again without a reset effect
  const [revealedId, setRevealedId] = useState<string | null>(null);
  const revealed = card !== null && revealedId === card.id;
  const reveal = () => {
    if (card) setRevealedId(card.id);
  };

  /**
   * Save Again / Hard / Good / Easy on the server (the same schedule Memo
   * Space uses), then move on to the next card (closes after the last one).
   */
  const rate = (rating: TCardReviewRating) => {
    if (!card || !revealed) return;
    saveReview(
      { cardId: card.id, rating },
      { onError: () => showErrorNoti(t("save_error")) },
    );
    if (nextCard) goNext();
    else close();
  };

  // review status chip: new, due now, or the date it comes back. "Now" is
  // read when the card changes (not during render).
  const review = card?.review ?? null;
  const [now, setNow] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
  }, [card?.id, review]);
  const dueAt = review ? new Date(review.dueAt) : null;
  const reviewStatus: "new" | "due" | "next" = !dueAt
    ? "new"
    : dueAt.getTime() <= now
      ? "due"
      : "next";

  // keyboard: ← / → step through the deck, Space / Enter reveal the answer,
  // then 1-4 = Again / Hard / Good / Easy.
  // Handlers are read through a ref so the listener isn't re-bound every render.
  const handlers = useRef({ goPrev, goNext, rate, reveal });
  useEffect(() => {
    handlers.current = { goPrev, goNext, rate, reveal };
  });
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          "input, textarea, [contenteditable='true'], [role='tab']",
        )
      )
        return;
      const h = handlers.current;
      if (e.key === "ArrowLeft") h.goPrev();
      else if (e.key === "ArrowRight") h.goNext();
      else if (
        (e.key === " " || e.key === "Enter") &&
        !target?.closest("button, a, [role='button']")
      ) {
        e.preventDefault();
        h.reveal();
      } else {
        const idx = ["1", "2", "3", "4"].indexOf(e.key);
        if (idx !== -1) h.rate(CARD_REVIEW_RATINGS[idx]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return {
    isMobile,
    isOpen,
    card,
    position,
    total,
    progress,
    prevCard,
    nextCard,
    review,
    reviewStatus,
    dueAt,
    revealed,
    reveal,
    close,
    goPrev,
    goNext,
    rate,
  };
};

export default useContainer;
