import {
  MATCHING_MAX_OPTIONS,
  MATCHING_MIN_OPTIONS,
  getEmptyMatchingQuestion,
  getMatchingLetter,
} from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/quiz-editor-schema";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

const useContainer = () => {
  const { control, getValues, setValue } = useFormContext();
  const options: string[] = useWatch({ control, name: "data.options" }) ?? [];
  const { fields, insert, remove } = useFieldArray({
    control,
    name: "data.questions",
  });

  /** Adds a blank row right after row `index`. */
  const addQuestion = (index: number) =>
    insert(index + 1, getEmptyMatchingQuestion());
  // Keep at least one row so the form never ends up empty.
  const removeQuestion = (index: number) => {
    if (fields.length > 1) remove(index);
  };
  const canRemove = fields.length > 1;

  /** Appends the next letter (A, B, C, D → E). */
  const addOption = () =>
    setValue("data.options", [...options, getMatchingLetter(options.length)], {
      shouldDirty: true,
      shouldValidate: true,
    });
  /** Removes the last letter; rows answered with it go back to unanswered,
   * so letters always stay in order with no gaps. */
  const removeOption = () => {
    const removed = options[options.length - 1];
    setValue("data.options", options.slice(0, -1), {
      shouldDirty: true,
      shouldValidate: true,
    });
    (getValues("data.questions") as { answer: string }[]).forEach((q, i) => {
      if (q.answer === removed) {
        setValue(`data.questions.${i}.answer`, "", { shouldDirty: true });
      }
    });
  };
  const canAddOption = options.length < MATCHING_MAX_OPTIONS;
  const canRemoveOption = options.length > MATCHING_MIN_OPTIONS;

  /** One answer per row: checking a letter replaces the previous pick, and
   * checking the picked letter again clears it. */
  const toggleAnswer = (current: string, letter: string) =>
    current === letter ? "" : letter;

  return {
    control,
    fields,
    options,
    addOption,
    removeOption,
    canAddOption,
    canRemoveOption,
    toggleAnswer,
    addQuestion,
    removeQuestion,
    canRemove,
  };
};

export default useContainer;
