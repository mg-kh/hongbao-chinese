import CustomRichTextEditor from "@/components/Inputs/CustomRichTextEditor/CustomRichTextEditor";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import {
  ActionIcon,
  Badge,
  Button,
  Divider,
  Paper,
  Text,
  TextInput,
  Tooltip,
} from "@mantine/core";
import {
  IconArrowRight,
  IconMinus,
  IconPlus,
  IconRowInsertBottom,
  IconTrash,
} from "@tabler/icons-react";
import { Controller } from "react-hook-form";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/MatchingForm/useContainer";

const MatchingForm = () => {
  const {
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
  } = useContainer();
  return (
    <div className="flex flex-col gap-5">
      <CustomTextInput
        control={control}
        name="title"
        className="w-full!"
        label="Title"
        placeholder="Match each sentence with the correct option"
      />
      <CustomRichTextEditor
        control={control}
        name="data.question"
        label="Question"
      />

      {/* Answer options: letters only, what they refer to lives in the question above. */}
      <Paper withBorder radius="md" p="md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <Text fw={600}>Answer options</Text>
            <Text size="xs" c="dimmed">
              Letters students pick from. Describe what each letter refers to in
              the question above.
            </Text>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Tooltip label="Remove last option" withArrow>
              <ActionIcon
                onClick={removeOption}
                disabled={!canRemoveOption}
                variant="default"
                size="lg"
                aria-label="Remove last option"
              >
                <IconMinus size={16} />
              </ActionIcon>
            </Tooltip>
            <Text fw={600} className="w-7 text-center" aria-live="polite">
              {options.length}
            </Text>
            <Tooltip label="Add option" withArrow>
              <ActionIcon
                onClick={addOption}
                disabled={!canAddOption}
                variant="default"
                size="lg"
                aria-label="Add option"
              >
                <IconPlus size={16} />
              </ActionIcon>
            </Tooltip>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {options.map((letter) => (
            <Badge
              key={letter}
              size="xl"
              radius="md"
              variant="light"
              className="h-10! w-10! p-0!"
            >
              {letter}
            </Badge>
          ))}
        </div>
      </Paper>

      {/* Question rows */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Text fw={600}>Questions</Text>
          <Text size="xs" c="dimmed">
            {fields.length} {fields.length === 1 ? "question" : "questions"}
          </Text>
        </div>
        {fields.map((f, i) => (
          <Controller
            key={f.id}
            control={control}
            name={`data.questions.${i}.answer`}
            render={({ field: { value, onChange }, fieldState }) => (
              <Paper
                withBorder
                radius="md"
                p="md"
                style={
                  fieldState.error
                    ? { borderColor: "var(--mantine-color-error)" }
                    : undefined
                }
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    {/* Custom number: blank falls back to the row position. */}
                    <Controller
                      control={control}
                      name={`data.questions.${i}.number`}
                      render={({ field, fieldState: numberState }) => (
                        <>
                          <Tooltip
                            label={
                              numberState.error?.message ??
                              "Custom number (leave blank to auto-number)"
                            }
                            withArrow
                          >
                            <TextInput
                              {...field}
                              value={field.value ?? ""}
                              placeholder={String(i + 1)}
                              size="xs"
                              radius="sm"
                              w={56}
                              error={!!numberState.error}
                              aria-label={`Custom number for question ${i + 1}`}
                              // Same red chip as the number on the student side.
                              classNames={{
                                input:
                                  "bg-hongbao-red-50! text-hongbao-red-600! placeholder:text-hongbao-red-300! dark:text-night-red!",
                              }}
                              styles={{
                                input: { textAlign: "center", fontWeight: 600 },
                              }}
                            />
                          </Tooltip>
                          <Text fw={500} className="truncate">
                            Question {field.value?.trim() || i + 1}
                          </Text>
                        </>
                      )}
                    />
                    {value ? (
                      <Badge
                        variant="light"
                        radius="sm"
                        leftSection={<IconArrowRight size={12} />}
                      >
                        {value}
                      </Badge>
                    ) : (
                      <Badge variant="outline" color="gray" radius="sm">
                        No answer
                      </Badge>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Tooltip label="Insert question below" withArrow>
                      <ActionIcon
                        onClick={() => addQuestion(i)}
                        variant="default"
                        size="lg"
                        aria-label={`Add question after question ${i + 1}`}
                      >
                        <IconRowInsertBottom size={16} />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip label="Delete question" withArrow>
                      <ActionIcon
                        onClick={() => removeQuestion(i)}
                        disabled={!canRemove}
                        variant="light"
                        color="red"
                        size="lg"
                        aria-label={`Delete question ${i + 1}`}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Tooltip>
                  </div>
                </div>

                <CustomRichTextEditor
                  control={control}
                  name={`data.questions.${i}.label`}
                  commands={["image", "ruby"]}
                />

                <Divider my="sm" variant="dashed" />

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                  <Text size="sm" c="dimmed" className="shrink-0">
                    Correct answer
                  </Text>
                  <div className="flex flex-wrap gap-1.5">
                    {options.map((letter) => {
                      const selected = value === letter;
                      return (
                        <Button
                          key={letter}
                          size="compact-md"
                          radius="md"
                          variant={selected ? "filled" : "default"}
                          className="w-9.5! px-0!"
                          aria-pressed={selected}
                          aria-label={`Question ${i + 1}: ${letter}`}
                          onClick={() => onChange(toggleAnswer(value, letter))}
                        >
                          {letter}
                        </Button>
                      );
                    })}
                  </div>
                </div>
                {fieldState.error?.message && (
                  <Text size="xs" c="red" mt={6}>
                    {fieldState.error.message}
                  </Text>
                )}
              </Paper>
            )}
          />
        ))}
        <Button
          variant="light"
          leftSection={<IconPlus size={16} />}
          onClick={() => addQuestion(fields.length - 1)}
          className="self-start"
        >
          Add question
        </Button>
      </div>
    </div>
  );
};

export default MatchingForm;
