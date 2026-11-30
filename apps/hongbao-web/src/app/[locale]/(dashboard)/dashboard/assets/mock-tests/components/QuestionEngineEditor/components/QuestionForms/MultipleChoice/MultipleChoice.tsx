import CustomRichTextEditor from "@/components/Inputs/CustomRichTextEditor/CustomRichTextEditor";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import { Button } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/MultipleChoice/useContainer";
import QuestionBlock from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/MultipleChoice/components/QuestionBlock/QuestionBlock";

const MultipleChoice = () => {
  const { control, fields, addQuestion, removeQuestion, canRemoveQuestion } =
    useContainer();
  return (
    <div className="flex flex-col gap-5">
      <CustomTextInput
        control={control}
        name="title"
        className="w-full!"
        label="Title"
        placeholder="Choose the correct answer"
      />
      <CustomRichTextEditor
        control={control}
        name="data.question"
        label="Question (optional)"
      />

      {fields.map((f, i) => (
        <QuestionBlock
          key={f.id}
          index={i}
          canRemove={canRemoveQuestion}
          onRemove={() => removeQuestion(i)}
        />
      ))}

      <Button
        variant="light"
        leftSection={<IconPlus size={16} />}
        onClick={addQuestion}
        className="self-start"
      >
        Add question
      </Button>
    </div>
  );
};

export default MultipleChoice;
