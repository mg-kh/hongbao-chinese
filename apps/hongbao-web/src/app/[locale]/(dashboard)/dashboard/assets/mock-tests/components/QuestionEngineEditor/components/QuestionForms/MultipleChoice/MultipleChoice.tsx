import CustomRichTextEditor from "@/components/Inputs/CustomRichTextEditor/CustomRichTextEditor";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import { ActionIcon, Badge, Button, Paper, Text, Tooltip } from "@mantine/core";
import { IconCheck, IconPlus, IconTrash } from "@tabler/icons-react";
import { Controller } from "react-hook-form";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/MultipleChoice/useContainer";

const MultipleChoice = () => {
  const {
    control,
    fields,
    watchedOptions,
    addOption,
    removeOption,
    addInitialOptions,
    getLetter,
  } = useContainer();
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
        label="Question"
      />

      <Controller
        control={control}
        name="data.answer"
        render={({ field: { value, onChange }, fieldState }) => (
          <div className="flex flex-col gap-3">
            <div className="flex items-end justify-between gap-2">
              <div className="flex flex-col gap-0.5">
                <Text fw={600}>Options</Text>
                <Text size="xs" c="dimmed">
                  Write each option, then mark the correct one.
                </Text>
              </div>
              {fields.length > 0 && (
                <Text size="xs" c="dimmed" className="shrink-0">
                  {fields.length} {fields.length === 1 ? "option" : "options"}
                </Text>
              )}
            </div>

            {fields.length === 0 ? (
              <Paper
                withBorder
                radius="md"
                p="xl"
                className="flex flex-col items-center gap-3 border-dashed! text-center"
              >
                <Button
                  leftSection={<IconPlus size={16} />}
                  onClick={addInitialOptions}
                >
                  Add options
                </Button>
              </Paper>
            ) : (
              <>
                {fields.map((f, i) => {
                  const optionValue = watchedOptions[i]?.value;
                  const isCorrect = !!optionValue && value === optionValue;
                  return (
                    <Paper
                      key={f.id}
                      withBorder
                      radius="md"
                      p="md"
                      style={
                        isCorrect
                          ? {
                              borderColor: "var(--mantine-color-green-6)",
                              boxShadow:
                                "0 0 0 1px var(--mantine-color-green-6)",
                            }
                          : undefined
                      }
                    >
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge
                            size="lg"
                            radius="sm"
                            variant="filled"
                            color={isCorrect ? "green" : "gray"}
                          >
                            {getLetter(i)}
                          </Badge>
                          <Text fw={500}>Option {getLetter(i)}</Text>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <Button
                            size="compact-sm"
                            radius="md"
                            color="green"
                            variant={isCorrect ? "filled" : "default"}
                            leftSection={<IconCheck size={14} />}
                            aria-pressed={isCorrect}
                            onClick={() => optionValue && onChange(optionValue)}
                          >
                            {isCorrect ? "Correct" : "Mark correct"}
                          </Button>
                          <Tooltip label="Delete option" withArrow>
                            <ActionIcon
                              onClick={() => removeOption(i)}
                              variant="light"
                              color="red"
                              size="lg"
                              aria-label={`Delete option ${getLetter(i)}`}
                            >
                              <IconTrash size={16} />
                            </ActionIcon>
                          </Tooltip>
                        </div>
                      </div>
                      <CustomRichTextEditor
                        control={control}
                        name={`data.options.${i}.label`}
                        commands={["image", "ruby"]}
                      />
                    </Paper>
                  );
                })}
                <Button
                  variant="light"
                  leftSection={<IconPlus size={16} />}
                  onClick={addOption}
                  className="self-start"
                >
                  Add option
                </Button>
              </>
            )}

            {fieldState.error?.message && (
              <Text size="xs" c="red">
                {fieldState.error.message}
              </Text>
            )}
          </div>
        )}
      />
    </div>
  );
};

export default MultipleChoice;
