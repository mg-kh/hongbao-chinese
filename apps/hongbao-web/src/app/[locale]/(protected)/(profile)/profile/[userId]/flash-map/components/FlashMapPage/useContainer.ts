"use client";

import { buildReviewQueue } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/memo-space/review";
import useMyFlashcards from "@/hooks/global-data-fetching/useMyFlashcards";
import useMySubscription from "@/hooks/global-data-fetching/useMySubscription";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export const ALL_DECKS = "all";

/**
 * Flash Map: every card of every enrolled flashcard deck at a glance,
 * narrowed to one deck with the dropdown. Tapping a card opens its connection map.
 */
const useContainer = () => {
  const t = useTranslations("Profile.FlashMap");
  const { userId } = useParams();

  const { flashcards, cards, isLoading } = useMyFlashcards();
  const { isActive: isSubscribed, isLoading: isLoadingSubscription } =
    useMySubscription();

  const [deck, setDeck] = useState(ALL_DECKS);
  const changeDeck = (value: string | null) => setDeck(value ?? ALL_DECKS);

  const deckCards = useMemo(
    () =>
      deck === ALL_DECKS
        ? cards
        : cards.filter((c) => c.flashcard?.id === deck),
    [cards, deck],
  );

  const deckOptions = useMemo(
    () => [
      { value: ALL_DECKS, label: t("all_decks") },
      ...flashcards.map((f) => ({ value: f.id, label: f.name })),
    ],
    [flashcards, t],
  );

  // cards due for review in Memo Space; "now" is read after mount
  const [now, setNow] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
  }, [cards]);
  const dueIds = useMemo(
    () => new Set(now ? buildReviewQueue(cards, now) : []),
    [cards, now],
  );

  return {
    userId: String(userId),
    isLoading: isLoading || isLoadingSubscription,
    hasDecks: flashcards.length > 0,
    isSubscribed,
    showDeckPicker: flashcards.length > 1,
    deck,
    deckOptions,
    changeDeck,
    deckCards,
    dueIds,
  };
};

export default useContainer;
