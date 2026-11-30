import { getEmptyMultipleChoiceItem } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/quiz-editor-schema";
import { useFieldArray, useFormContext } from "react-hook-form";

/** The list of question blocks (`data.questions`) of a multiple-choice item. */
const useContainer = () => {
  const { control } = useFormContext();
  const questions = useFieldArray({
    control,
    name: "data.questions",
  });

  const addQuestion = () => questions.append(getEmptyMultipleChoiceItem());
  const removeQuestion = (index: number) => questions.remove(index);

  return {
    control,
    fields: questions.fields,
    addQuestion,
    removeQuestion,
    canRemoveQuestion: questions.fields.length > 1,
  };
};

export default useContainer;
