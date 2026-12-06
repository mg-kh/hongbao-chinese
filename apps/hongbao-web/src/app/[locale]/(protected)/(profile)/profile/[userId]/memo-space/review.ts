import type { TCard } from "@/hooks/global-data-fetching/useMyFlashcards";

/**
 * Memo Space only holds cards the user has rated in Flashcards: a card with
 * no review yet is still being learned there and never shows up here.
 */
export const isInMemoSpace = (
  card: TCard,
): card is TCard & { review: NonNullable<TCard["review"]> } =>
  card.review !== null;

/** A rated card is due once its next review date has passed. */
export const isCardDue = (card: TCard, now: number) =>
  isInMemoSpace(card) && new Date(card.review.dueAt).getTime() <= now;

/** Ids of the rated cards due now, the longest overdue first. */
export const buildReviewQueue = (cards: TCard[], now: number): string[] =>
  cards
    .filter(isInMemoSpace)
    .filter((c) => new Date(c.review.dueAt).getTime() <= now)
    .sort(
      (a, b) =>
        new Date(a.review.dueAt).getTime() - new Date(b.review.dueAt).getTime(),
    )
    .map((c) => c.id);

/** Earliest upcoming review date among cards that are not due yet. */
export const nextDueAt = (cards: TCard[], now: number): Date | null => {
  let next: number | null = null;
  for (const c of cards) {
    if (!c.review) continue;
    const at = new Date(c.review.dueAt).getTime();
    if (at > now && (next === null || at < next)) next = at;
  }
  return next === null ? null : new Date(next);
};

export type TIntervalKey = "now" | "days" | "months";

/** Short interval label for a rating button; `translate` resolves `*.interval.*`. */
export const formatInterval = (
  days: number,
  translate: (key: TIntervalKey, values?: { count: number }) => string,
) => {
  if (days <= 0) return translate("now");
  if (days < 30) return translate("days", { count: days });
  return translate("months", { count: Math.round(days / 30) });
};
