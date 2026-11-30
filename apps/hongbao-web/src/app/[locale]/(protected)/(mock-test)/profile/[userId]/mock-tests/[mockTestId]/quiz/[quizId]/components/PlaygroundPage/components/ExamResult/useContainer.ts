import { TPartResult } from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import { useMemo, useState } from "react";

export type TReviewFilter = "all" | "wrong";

const useContainer = (partResults: TPartResult[], elapsed: number) => {
  const [filter, setFilter] = useState<TReviewFilter>("all");

  const counts = useMemo(() => {
    // Counted per sub question, like the score.
    const all = partResults.flatMap((r) => r.graded.flatMap((g) => g.subs));
    return {
      wrong: all.filter((s) => s.isAnswered && !s.isCorrect).length,
      skipped: all.filter((s) => !s.isAnswered).length,
    };
  }, [partResults]);

  /** Each part's questions to list, keeping their exam-wide numbers. */
  const reviewParts = useMemo(
    () =>
      partResults
        .map((r, pi) => ({
          partNumber: pi + 1,
          result: r,
          items: r.graded
            .map((g, qi) => ({ graded: g, number: r.part.startNumber + qi }))
            .filter((it) => filter === "all" || !it.graded.isCorrect),
        }))
        .filter((p) => p.items.length > 0),
    [partResults, filter],
  );

  return {
    filter,
    setFilter: (value: string) => setFilter(value as TReviewFilter),
    wrongCount: counts.wrong,
    skippedCount: counts.skipped,
    reviewParts,
    elapsedMinutes: Math.floor(elapsed / 60),
    elapsedSeconds: elapsed % 60,
  };
};

export default useContainer;
