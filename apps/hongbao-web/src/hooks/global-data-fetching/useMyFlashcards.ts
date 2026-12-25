import type { TCardReviewRating } from "@repo/shared";
import { useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import useApiQuery from "@/hooks/fetching/useApiQuery";

export type TCardExampleUsage = {
  pinyin: string;
  chinese: string;
  meaningEn: string;
  meaningMm: string;
};

export type TCardCategory = {
  id: string;
  name: string;
};

/** The user's FSRS state for a card; `null` = never reviewed. */
export type TCardReview = {
  interval: number;
  stability: number; // days until recall chance falls to 90%
  difficulty: number; // 1 (easy) - 10 (hard)
  reps: number;
  lapses: number;
  lastRating: TCardReviewRating | null;
  dueAt: string; // ISO date - the card appears again from this moment
  lastReviewedAt: string | null;
};

export type TCard = {
  id: string;
  cnWord: string;
  pinyin: string;
  type: string;
  meaningEn: string;
  meaningMm: string;
  exampleUsage: TCardExampleUsage[];
  /** Optional phrases built on the word; same shape as an example. */
  phrases?: TCardExampleUsage[];
  review: TCardReview | null;
  flashcard: {
    id: string;
    name: string;
    category: TCardCategory | null;
  } | null;
};

export type TMyFlashcard = {
  id: string;
  name: string;
  imageUrl: string | null;
  cardCount: number;
  category: TCardCategory | null;
  cards: Omit<TCard, "flashcard">[];
};

/** Cards with their deck attached, keyed by the cached card they came from. */
const withDeckCache = new WeakMap<object, TCard>();

/**
 * `card` with its deck attached. Reuses the object made last time while the
 * cached card and its deck are unchanged - React Query keeps unchanged parts
 * of the cache identical after a rating, so only the rated card gets a new
 * object and memoised tiles / map nodes for the rest skip re-rendering.
 */
const withDeck = (
  card: Omit<TCard, "flashcard">,
  deck: Pick<TMyFlashcard, "id" | "name" | "category">,
): TCard => {
  const prev = withDeckCache.get(card);
  if (
    prev?.flashcard?.id === deck.id &&
    prev.flashcard.name === deck.name &&
    prev.flashcard.category === deck.category
  )
    return prev;
  const next: TCard = {
    ...card,
    flashcard: { id: deck.id, name: deck.name, category: deck.category },
  };
  withDeckCache.set(card, next);
  return next;
};

/** Cache key of the deck list; one deck lives under `[...KEY, id]`. */
export const MY_FLASHCARDS_KEY = ["my-flashcards"];

/**
 * Reviews are written straight into the cache (see `useReviewCard`), so the
 * data only goes out of date when decks or the subscription change. Without this,
 * every page that mounts these hooks (profile, Flash Map, Memo Space, decks)
 * refetched every deck with all its cards.
 */
const STALE_TIME = 5 * 60_000;

/**
 * The flashcard decks the user enrolled in; none without a subscription
 * (`my-flashcards`), plus their cards flattened into one list. Shared by the
 * profile flashcards page and the profile stats.
 */
const useMyFlashcards = () => {
  const { data, isLoading } = useApiQuery<
    { data: TMyFlashcard[] },
    TMyFlashcard[]
  >({
    url: `my-flashcards`,
    key: MY_FLASHCARDS_KEY,
    select: (res) => res?.data,
    staleTime: STALE_TIME,
  });

  const flashcards = useMemo(() => data ?? [], [data]);

  const cards = useMemo<TCard[]>(
    () =>
      flashcards.flatMap((deck) =>
        deck.cards.map((card) => withDeck(card, deck)),
      ),
    [flashcards],
  );

  return { flashcards, cards, isLoading };
};

export default useMyFlashcards;

/**
 * One deck with its cards (`my-flashcards/:id`). 403s without a
 * subscription. Starts from the deck list when it is cached (the profile, Flash
 * Map and Memo Space load it), so opening a deck from there needs no request.
 */
export const useMyFlashcardDetail = (flashcardId: string) => {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useApiQuery<
    { data: TMyFlashcard },
    TMyFlashcard
  >({
    url: `my-flashcards/${flashcardId}`,
    key: [...MY_FLASHCARDS_KEY, flashcardId],
    select: (res) => res?.data,
    enabled: !!flashcardId,
    retry: false,
    staleTime: STALE_TIME,
    initialData: () => {
      const deck = queryClient
        .getQueryData<{ data: TMyFlashcard[] }>(MY_FLASHCARDS_KEY)
        ?.data?.find((d) => d.id === flashcardId);
      return deck ? { data: deck } : undefined;
    },
    // as fresh as the list it came from, so staleTime still applies
    initialDataUpdatedAt: () =>
      queryClient.getQueryState(MY_FLASHCARDS_KEY)?.dataUpdatedAt,
  });

  const cards = useMemo<TCard[]>(
    () => (data ? data.cards.map((card) => withDeck(card, data)) : []),
    [data],
  );

  return { flashcard: data ?? null, cards, isLoading, isError };
};
