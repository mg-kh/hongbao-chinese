import { z } from "zod";

/**
 * Spaced repetition (Anki / SM-2 style) for flashcard cards. Shared so the API
 * saves exactly the schedule the web app previews on the rating buttons.
 */

export const CARD_REVIEW_RATINGS = ["again", "hard", "good", "easy"] as const;
export type TCardReviewRating = (typeof CARD_REVIEW_RATINGS)[number];

export const ReviewCardSchema = z.object({
  cardId: z.string().min(1),
  rating: z.enum(CARD_REVIEW_RATINGS),
});
export type TReviewCard = z.infer<typeof ReviewCardSchema>;

/** The scheduling part of a user's review state for one card. */
export type TCardSchedule = {
  interval: number; // days until the card is due again
  ease: number;
  reps: number; // successful reviews in a row
  lapses: number; // times "again" was pressed after the card was learned
};

export const DEFAULT_EASE = 2.5;
const MIN_EASE = 1.3;
const DAY_MS = 24 * 60 * 60 * 1000;

/** State of a card that has never been reviewed. */
export const newCardSchedule = (): TCardSchedule => ({
  interval: 0,
  ease: DEFAULT_EASE,
  reps: 0,
  lapses: 0,
});

/** Days until the card is due again after `rating` (0 = due right away). */
export const nextReviewInterval = (
  schedule: TCardSchedule,
  rating: TCardReviewRating,
): number => {
  switch (rating) {
    case "again":
      return 0;
    case "hard":
      return Math.max(1, Math.round((schedule.interval || 1) * 1.2));
    case "good":
      return schedule.reps === 0
        ? 1
        : Math.max(1, Math.round(schedule.interval * schedule.ease));
    case "easy":
      return schedule.reps === 0
        ? 3
        : Math.max(2, Math.round(schedule.interval * schedule.ease * 1.3));
  }
};

/** Apply a rating: the next schedule and the date the card appears again. */
export const scheduleCardReview = (
  schedule: TCardSchedule,
  rating: TCardReviewRating,
  now = new Date(),
): TCardSchedule & { dueAt: Date } => {
  const interval = nextReviewInterval(schedule, rating);
  const ease =
    rating === "again"
      ? Math.max(MIN_EASE, schedule.ease - 0.2)
      : rating === "hard"
        ? Math.max(MIN_EASE, schedule.ease - 0.15)
        : rating === "easy"
          ? schedule.ease + 0.15
          : schedule.ease;

  return {
    interval,
    ease: Math.round(ease * 100) / 100,
    reps: rating === "again" ? 0 : schedule.reps + 1,
    lapses:
      rating === "again" && schedule.reps > 0
        ? schedule.lapses + 1
        : schedule.lapses,
    dueAt: new Date(now.getTime() + interval * DAY_MS),
  };
};
