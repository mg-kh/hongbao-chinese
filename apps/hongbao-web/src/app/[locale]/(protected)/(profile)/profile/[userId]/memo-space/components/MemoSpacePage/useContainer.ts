"use client";

import {
  buildReviewQueue,
  isInMemoSpace,
  nextDueAt,
} from "@/app/[locale]/(protected)/(profile)/profile/[userId]/memo-space/review";
import useMyFlashcards, {
  type TCard,
} from "@/hooks/global-data-fetching/useMyFlashcards";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export const ALL_DECKS = "all";

/** One review session: the deck, the cards that were due, and when it began. */
type Session = {
  deck: string;
  cardIds: string[];
  startedAt: number;
};

/** Rated in this session and not sent back with "again". */
const isDoneInSession = (card: TCard, startedAt: number) =>
  !!card.review?.lastReviewedAt &&
  new Date(card.review.lastReviewedAt).getTime() >= startedAt &&
  card.review.lastRating !== "again";

/**
 * Memo Space starts empty: a card arrives once the user rates it in
 * Flashcards, then comes back on the date set by its last Again / Hard /
 * Good / Easy rating (saved on the server). Due cards are shown as a grid of
 * previews, like a Flashcards deck, and open in the same card dialog.
 */
const useContainer = () => {
  const t = useTranslations("Profile.MemoSpace");
  const { userId } = useParams();

  const { flashcards: allDecks, cards, isLoading } = useMyFlashcards();
  // only cards already rated in Flashcards, and the decks that have some
  const allCards = useMemo(() => cards.filter(isInMemoSpace), [cards]);
  const flashcards = useMemo(
    () =>
      allDecks.filter((f) => allCards.some((c) => c.flashcard?.id === f.id)),
    [allDecks, allCards],
  );

  // starts on "All decks"; the dropdown narrows it to one deck
  const [deck, setDeck] = useState(ALL_DECKS);
  const deckCards = useMemo(
    () =>
      deck === ALL_DECKS
        ? allCards
        : allCards.filter((c) => c.flashcard?.id === deck),
    [allCards, deck],
  );
  const cardById = useMemo(
    () => new Map<string, TCard>(allCards.map((c) => [c.id, c])),
    [allCards],
  );

  const [session, setSession] = useState<Session | null>(null);
  // index of the card open in the dialog, null when it's closed
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Take the due cards once per deck. Ratings update the cached cards, so
  // the list must not rebuild on every change - the grid would reshuffle
  // under the open dialog. Only a deck change (or first load) rebuilds it.
  useEffect(() => {
    if (isLoading || session?.deck === deck) return;
    const startedAt = Date.now();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSession({
      deck,
      cardIds: buildReviewQueue(deckCards, startedAt),
      startedAt,
    });
    setActiveIndex(null);
  }, [isLoading, deck, deckCards, session?.deck]);

  // session cards with their latest review state
  const sessionCards = useMemo(
    () =>
      (session?.cardIds ?? [])
        .map((id) => cardById.get(id))
        .filter((c) => c !== undefined),
    [session, cardById],
  );
  const startedAt = session?.startedAt ?? 0;
  const doneIds = useMemo(
    () =>
      new Set(
        sessionCards
          .filter((c) => isDoneInSession(c, startedAt))
          .map((c) => c.id),
      ),
    [sessionCards, startedAt],
  );
  const total = sessionCards.length;
  const completedCount = doneIds.size;
  const percent = total > 0 ? (completedCount / total) * 100 : 0;
  const allDone = total > 0 && completedCount === total;

  /** Open the first card not reviewed yet in this session. */
  const startReview = () => {
    const i = sessionCards.findIndex((c) => !doneIds.has(c.id));
    setActiveIndex(i === -1 ? 0 : i);
  };

  /** Review every rated card of the deck again, due or not. */
  const practiceAgain = () => {
    setSession({
      deck,
      cardIds: deckCards.map((c) => c.id),
      startedAt: Date.now(),
    });
    setActiveIndex(null);
  };

  const changeDeck = (value: string | null) => setDeck(value ?? ALL_DECKS);

  const deckOptions = useMemo(
    () => [
      { value: ALL_DECKS, label: t("all_decks") },
      ...flashcards.map((f) => ({ value: f.id, label: f.name })),
    ],
    [flashcards, t],
  );
  const deckName = flashcards.find((f) => f.id === deck)?.name ?? t("title");

  // next review date, shown when nothing is due
  const upcoming = total === 0 ? nextDueAt(deckCards, startedAt) : null;

  return {
    userId: String(userId),
    isLoading: isLoading || !session,
    hasCards: allCards.length > 0,
    showDeckPicker: flashcards.length > 1,
    deck,
    deckOptions,
    changeDeck,
    deckName,
    deckCardCount: deckCards.length,
    sessionCards,
    doneIds,
    total,
    completedCount,
    percent,
    allDone,
    upcoming,
    activeIndex,
    setActiveIndex,
    startReview,
    practiceAgain,
  };
};

export default useContainer;
