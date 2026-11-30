import CustomRichTextEditor from "@/components/Inputs/CustomRichTextEditor/CustomRichTextEditor";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import { Text } from "@mantine/core";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/FillInTheBlankForm/useContainer";

/** Fill in the blank: the learner types the missing word(s) into a text
 * field, and it's graded against the plain-text answer typed here. */
const FillInTheBlankForm = () => {
  const { control } = useContainer();
  return (
    <div className="flex flex-col gap-5">
      <CustomTextInput
        control={control}
        name="title"
        className="w-full!"
        label="Title"
        placeholder="Fill in the blank"
      />
      <CustomRichTextEditor
        control={control}
        name="data.question"
        label="Question"
      />
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <Text fw={600}>Correct answer</Text>
          <Text size="xs" c="dimmed">
            Type exactly what the learner should enter. Extra spaces and
            letter case are ignored when grading.
          </Text>
        </div>
        <CustomTextInput
          control={control}
          name="data.answer"
          className="w-full!"
          placeholder="e.g. 是"
        />
      </div>
    </div>
  );
};

export default FillInTheBlankForm;
