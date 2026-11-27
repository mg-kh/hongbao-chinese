import { getMatchingLetter } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/quiz-editor-schema";
import { nanoid } from "nanoid";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

type TOption = { label: string; value: string };

const INITIAL_OPTIONS = 4;

const useContainer = () => {
  const { control } = useFormContext();
  const options = useFieldArray({
    control,
    name: "data.options",
  });
  const watchedOptions: TOption[] = useWatch({
    control,
    name: "data.options",
  }) ?? [];

  const addOption = () => options.append({ label: "", value: nanoid() });
  const removeOption = (index: number) => options.remove(index);
  /** Empty question: start with a set of blank options at once. */
  const addInitialOptions = () =>
    options.append(
      Array.from({ length: INITIAL_OPTIONS }, () => ({
        label: "",
        value: nanoid(),
      })),
    );

  return {
    control,
    fields: options.fields,
    watchedOptions,
    addOption,
    removeOption,
    addInitialOptions,
    getLetter: getMatchingLetter,
  };
};

export default useContainer;
