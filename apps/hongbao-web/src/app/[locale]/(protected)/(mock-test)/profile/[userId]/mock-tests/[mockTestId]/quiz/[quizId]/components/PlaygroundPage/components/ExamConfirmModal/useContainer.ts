import { TExamConfirm } from "@/app/[locale]/(protected)/(mock-test)/profile/[userId]/mock-tests/[mockTestId]/quiz/[quizId]/components/PlaygroundPage/types/mock-test-play.type";
import { useState } from "react";

/** Keeps the last kind's copy on screen while the modal animates closed. */
const useContainer = (kind: TExamConfirm) => {
  const [shown, setShown] = useState<Exclude<TExamConfirm, null>>("next");
  if (kind && kind !== shown) setShown(kind);

  return { shown, isExit: shown === "exit" };
};

export default useContainer;
