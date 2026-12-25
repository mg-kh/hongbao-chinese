import { z } from "zod";

/**
 * Spaced repetition for flashcard cards with FSRS-6 (Free Spaced Repetition
 * Scheduler, the algorithm Anki uses), with the default parameters. Shared so
 * the API saves exactly the schedule the web app previews on the rating
 * buttons.
 *
 * Each card has a memory state:
 * - stability: days until the chance of recalling the card drops to 90%
 * - difficulty: 1 (easy) to 10 (hard)
 * Every rating updates that state, and the next review is set for the day
 * the predicted recall falls to DESIRED_RETENTION.
 *
 * Differences from Anki: "again" brings the card back right away instead of
 * after 1-10 minute learning steps, and intervals are not fuzzed (so the
 * preview always matches what is saved).
 */

export const CARD_REVIEW_RATINGS = ["again", "hard", "good", "easy"] as const;
export type TCardReviewRating = (typeof CARD_REVIEW_RATINGS)[number];

export const ReviewCardSchema = z.object({
  cardId: z.string().min(1),
  rating: z.enum(CARD_REVIEW_RATINGS),
});
export type TReviewCard = z.infer<typeof ReviewCardSchema>;

/** The scheduling part of a user's saved review state for one card. */
export type TCardSchedule = {
  stability: number; // days until recall probability falls to 90%
  difficulty: number; // 1 (easy) - 10 (hard)
  reps: number; // successful reviews in a row
  lapses: number; // times "again" was pressed after the card was learned
  lastReviewedAt: Date | string | null;
};

/** The result of a rating: the new state, its interval and due date. */
export type TCardScheduleResult = Omit<TCardSchedule, "lastReviewedAt"> & {
  interval: number; // days until due again (0 = right away)
  dueAt: Date;
};

/** FSRS-6 default parameters (w0 - w20). */
export const FSRS_PARAMS = [
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722,
  0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425,
  0.0912, 0.0658, 0.1542,
] as const;

/** Target chance of still remembering a card when it comes due. */
export const DESIRED_RETENTION = 0.9;
const MAXIMUM_INTERVAL = 36500; // days
const S_MIN = 0.001;
const S_MAX = 36500;
const DAY_MS = 24 * 60 * 60 * 1000;

const w = (i: number) => FSRS_PARAMS[i]!;
const DECAY = -w(20);
const FACTOR = Math.pow(0.9, 1 / DECAY) - 1;

const GRADE: Record<TCardReviewRating, 1 | 2 | 3 | 4> = {
  again: 1,
  hard: 2,
  good: 3,
  easy: 4,
};

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
const round = (v: number, digits = 4) => {
  const f = 10 ** digits;
  return Math.round(v * f) / f;
};

/** Chance (0-1) of recalling a card `elapsedDays` after its last review. */
export const retrievability = (elapsedDays: number, stability: number) =>
  Math.pow(1 + (FACTOR * Math.max(0, elapsedDays)) / stability, DECAY);

const initStability = (g: number) => Math.max(S_MIN, w(g - 1));

const rawInitDifficulty = (g: number) => w(4) - Math.exp(w(5) * (g - 1)) + 1;
const initDifficulty = (g: number) => clamp(rawInitDifficulty(g), 1, 10);

const nextDifficulty = (d: number, g: number) => {
  const delta = -w(6) * (g - 3);
  const damped = d + (delta * (10 - d)) / 9; // smaller steps near 10
  // mean reversion towards the "easy" starting difficulty
  return clamp(w(7) * rawInitDifficulty(4) + (1 - w(7)) * damped, 1, 10);
};

const recallStability = (d: number, s: number, r: number, g: number) => {
  const hardPenalty = g === 2 ? w(15) : 1;
  const easyBonus = g === 4 ? w(16) : 1;
  return (
    s *
    (1 +
      Math.exp(w(8)) *
        (11 - d) *
        Math.pow(s, -w(9)) *
        (Math.exp((1 - r) * w(10)) - 1) *
        hardPenalty *
        easyBonus)
  );
};

const forgetStability = (d: number, s: number, r: number) =>
  Math.min(
    w(11) *
      Math.pow(d, -w(12)) *
      (Math.pow(s + 1, w(13)) - 1) *
      Math.exp((1 - r) * w(14)),
    s / Math.exp(w(17) * w(18)),
  );

/**
 * Reviewed again the same day: FSRS-6 short-term stability. Only "again"
 * can lower it.
 */
const shortTermStability = (s: number, g: number) => {
  const sinc = Math.exp(w(17) * (g - 3 + w(18))) * Math.pow(s, -w(19));
  return s * (g >= 2 ? Math.max(sinc, 1) : sinc);
};

/** Whole days between the last review and `now`. */
const elapsedDays = (last: Date | string | null, now: Date) =>
  last === null
    ? 0
    : Math.max(
        0,
        Math.floor((now.getTime() - new Date(last).getTime()) / DAY_MS),
      );

/** Days until recall falls to DESIRED_RETENTION for a card of `stability`. */
const intervalFor = (stability: number) =>
  clamp(
    Math.round(
      (stability / FACTOR) *
        (Math.pow(DESIRED_RETENTION, 1 / DECAY) - 1),
    ),
    1,
    MAXIMUM_INTERVAL,
  );

type TMemory = { stability: number; difficulty: number };

/** Memory state after rating a card graded `g`; `null` = a new card. */
const nextMemory = (
  schedule: TCardSchedule | null,
  g: number,
  now: Date,
): TMemory => {
  if (!schedule)
    return { stability: initStability(g), difficulty: initDifficulty(g) };

  const { stability: s, difficulty: d } = schedule;
  const t = elapsedDays(schedule.lastReviewedAt, now);
  const r = retrievability(t, s);
  const stability =
    t === 0
      ? shortTermStability(s, g)
      : g === 1
        ? forgetStability(d, s, r)
        : recallStability(d, s, r, g);

  return {
    stability: clamp(stability, S_MIN, S_MAX),
    difficulty: nextDifficulty(d, g),
  };
};

/**
 * Every rating's outcome for a card at once (`null` = a new card). Hard /
 * Good / Easy are kept in order: Hard <= Good < Easy.
 */
export const previewCardReview = (
  schedule: TCardSchedule | null,
  now = new Date(),
): Record<TCardReviewRating, TCardScheduleResult> => {
  const memory = (rating: TCardReviewRating) =>
    nextMemory(schedule, GRADE[rating], now);
  const again = memory("again");
  const hard = memory("hard");
  const good = memory("good");
  const easy = memory("easy");

  let goodIvl = intervalFor(good.stability);
  const hardIvl = Math.min(intervalFor(hard.stability), goodIvl);
  goodIvl = Math.max(goodIvl, hardIvl + 1);
  const easyIvl = Math.max(intervalFor(easy.stability), goodIvl + 1);

  const reps = schedule?.reps ?? 0;
  const lapses = schedule?.lapses ?? 0;
  const result = (
    m: TMemory,
    interval: number,
    lapsed = false,
  ): TCardScheduleResult => ({
    stability: round(m.stability),
    difficulty: round(m.difficulty),
    interval,
    reps: lapsed ? 0 : reps + 1,
    lapses: lapsed && reps > 0 ? lapses + 1 : lapses,
    dueAt: new Date(now.getTime() + interval * DAY_MS),
  });

  return {
    // forgotten: back right away, to be relearned in the same session
    again: result(again, 0, true),
    hard: result(hard, hardIvl),
    good: result(good, goodIvl),
    easy: result(easy, easyIvl),
  };
};

/** Days until the card is due again after `rating` (0 = due right away). */
export const nextReviewInterval = (
  schedule: TCardSchedule | null,
  rating: TCardReviewRating,
  now = new Date(),
): number => previewCardReview(schedule, now)[rating].interval;

/** Apply a rating: the next memory state and the date the card appears again. */
export const scheduleCardReview = (
  schedule: TCardSchedule | null,
  rating: TCardReviewRating,
  now = new Date(),
): TCardScheduleResult => previewCardReview(schedule, now)[rating];
