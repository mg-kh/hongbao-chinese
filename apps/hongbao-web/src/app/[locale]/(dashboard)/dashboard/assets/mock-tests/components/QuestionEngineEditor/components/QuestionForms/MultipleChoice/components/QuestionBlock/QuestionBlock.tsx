import CustomRichTextEditor from "@/components/Inputs/CustomRichTextEditor/CustomRichTextEditor";
import {
  ActionIcon,
  Badge,
  Button,
  Collapse,
  Paper,
  Text,
  TextInput,
  Tooltip,
} from "@mantine/core";
import {
  IconCheck,
  IconChevronDown,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import React, { useState } from "react";
import { Controller } from "react-hook-form";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/MultipleChoice/components/QuestionBlock/useContainer";

/** Plain-text preview of rich-text HTML, shown on a collapsed header. */
const toPreview = (html?: string) =>
  (html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const CollapseToggle = ({
  opened,
  onToggle,
  label,
}: {
  opened: boolean;
  onToggle: () => void;
  label: string;
}) => (
  <Tooltip label={opened ? "Collapse" : "Expand"} withArrow>
    <ActionIcon
      onClick={onToggle}
      variant="subtle"
      color="gray"
      size="lg"
      aria-expanded={opened}
      aria-label={`${opened ? "Collapse" : "Expand"} ${label}`}
    >
      <IconChevronDown
        size={18}
        style={{
          transform: opened ? "rotate(0deg)" : "rotate(-90deg)",
          transition: "transform 200ms ease",
        }}
      />
    </ActionIcon>
  </Tooltip>
);

interface Props {
  index: number;
  canRemove: boolean;
  onRemove: () => void;
}

/** One question of a multiple-choice item: its prompt, options, and the
 * option marked correct. */
const QuestionBlock: React.FC<Props> = ({ index, canRemove, onRemove }) => {
  const {
    control,
    fields,
    watchedOptions,
    addOption,
    removeOption,
    addInitialOptions,
    getLetter,
    questionHtml,
  } = useContainer({ index });
  const number = index + 1;
  const [questionOpened, setQuestionOpened] = useState(true);
  const questionPreview = toPreview(questionHtml);

  return (
    <Paper withBorder radius="md" p="md" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1">
          <CollapseToggle
            opened={questionOpened}
            onToggle={() => setQuestionOpened((o) => !o)}
            label={`question ${number}`}
          />
          {/* Custom number: blank falls back to the block position. */}
          <Controller
            control={control}
            name={`data.questions.${index}.number`}
            render={({ field, fieldState }) => (
              <div className="flex items-center gap-2">
                <Tooltip
                  label={
                    fieldState.error?.message ??
                    "Custom number (leave blank to auto-number)"
                  }
                  withArrow
                >
                  <TextInput
                    {...field}
                    value={field.value ?? ""}
                    placeholder={String(number)}
                    size="xs"
                    radius="sm"
                    w={56}
                    error={!!fieldState.error}
                    aria-label={`Custom number for question ${number}`}
                    // Same red chip as the number on the student side.
                    classNames={{
                      input:
                        "bg-hongbao-red-50! text-hongbao-red-600! placeholder:text-hongbao-red-300! dark:text-night-red!",
                    }}
                    styles={{ input: { textAlign: "center", fontWeight: 600 } }}
                  />
                </Tooltip>
                <Text fw={600} className="shrink-0">
                  Question {field.value?.trim() || number}
                </Text>
              </div>
            )}
          />
          {!questionOpened && questionPreview && (
            <Text size="sm" c="dimmed" lineClamp={1} className="min-w-0">
              {questionPreview}
            </Text>
          )}
        </div>
        {canRemove && (
          <Tooltip label="Delete question" withArrow>
            <ActionIcon
              onClick={onRemove}
              variant="light"
              color="red"
              size="lg"
              aria-label={`Delete question ${number}`}
            >
              <IconTrash size={16} />
            </ActionIcon>
          </Tooltip>
        )}
      </div>

      <Collapse expanded={questionOpened}>
        <div className="flex flex-col gap-4">
          <CustomRichTextEditor
            control={control}
            name={`data.questions.${index}.question`}
            label="Question"
          />

          <Controller
            control={control}
            name={`data.questions.${index}.answer`}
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
                      {fields.length}{" "}
                      {fields.length === 1 ? "option" : "options"}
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
                                onClick={() =>
                                  optionValue && onChange(optionValue)
                                }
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
                            name={`data.questions.${index}.options.${i}.label`}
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
      </Collapse>
    </Paper>
  );
};

export default QuestionBlock;
