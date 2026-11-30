import { getMatchingLetter } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/quiz-editor-schema";
import { nanoid } from "nanoid";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

type TOption = { label: string; value: string };

const INITIAL_OPTIONS = 4;

interface Params {
  index: number;
}

/** Options of one multiple-choice question block (`data.questions.{index}`). */
const useContainer = ({ index }: Params) => {
  const { control } = useFormContext();
  const optionsName = `data.questions.${index}.options` as const;
  const options = useFieldArray({
    control,
    name: optionsName,
  });
  const watchedOptions: TOption[] =
    useWatch({
      control,
      name: optionsName,
    }) ?? [];
  const questionHtml: string | undefined = useWatch({
    control,
    name: `data.questions.${index}.question`,
  });

  const addOption = () => options.append({ label: "", value: nanoid() });
  const removeOption = (optionIndex: number) => options.remove(optionIndex);
  /** Empty block: start with a set of blank options at once. */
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
    questionHtml,
  };
};

export default useContainer;
