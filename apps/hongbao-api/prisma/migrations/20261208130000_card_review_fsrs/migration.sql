-- Memo Space moves from SM-2 (ease factor) to FSRS-6 (stability + difficulty).

-- AlterTable
ALTER TABLE "CardReview" ADD COLUMN "stability" DOUBLE PRECISION,
ADD COLUMN "difficulty" DOUBLE PRECISION;

-- Convert existing SM-2 reviews into FSRS memory states, as Anki does for
-- cards without a review history (fsrs-rs `memory_state_from_sm2`, 90%
-- retention): stability = the current interval, and difficulty is solved
-- from the ease factor with the default FSRS-6 parameters
-- (w8 = 1.8722, w9 = 0.1666, w10 = 0.796). Cards last rated "again"
-- (interval 0) get the stability of a first "again" (w0 = 0.212).
UPDATE "CardReview"
SET "stability" = CASE WHEN "interval" > 0 THEN "interval" ELSE 0.212 END,
    "difficulty" = LEAST(10, GREATEST(1,
      11 - ("ease" - 1) / (
        EXP(1.8722) * POWER(GREATEST("interval", 1), -0.1666) * (EXP(0.796 * (1 - 0.9)) - 1)
      )
    ));

-- AlterTable
ALTER TABLE "CardReview" ALTER COLUMN "stability" SET NOT NULL,
ALTER COLUMN "difficulty" SET NOT NULL,
DROP COLUMN "ease";
