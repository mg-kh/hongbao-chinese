import CustomRichTextEditor from "@/components/Inputs/CustomRichTextEditor/CustomRichTextEditor";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import { closestCenter, DndContext } from "@dnd-kit/core";
import {
  horizontalListSortingStrategy,
  SortableContext,
} from "@dnd-kit/sortable";
import { Button, Paper, Text, Tooltip } from "@mantine/core";
import { IconArrowsShuffle, IconPlus } from "@tabler/icons-react";
import SortableQuestionSlot from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/RearrangeForm/components/SortableQuestionSlot/SortableQuestionSlot";
import SortableWord from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/RearrangeForm/components/SortableWord/SortableWord";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionForms/RearrangeForm/useContainer";

const RearrangeForm = () => {
  const {
    control,
    questionFields,
    answerWords,
    sensors,
    handleAddWord,
    handleRemoveWord,
    handleShuffle,
    canShuffle,
    handleQuestionDragEnd,
    handleAnswerDragEnd,
  } = useContainer();

  return (
    <div className="flex flex-col gap-5">
      <CustomTextInput
        control={control}
        name="title"
        className="w-full!"
        placeholder="Re-arrange to get the correct answer"
        label="Title"
      />
      <CustomRichTextEditor
        control={control}
        name="data.question"
        label="Question (optional)"
      />

      <Paper withBorder radius="md" p="md">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="flex flex-col gap-0.5">
              <Text fw={600}>Question words</Text>
              <Text size="xs" c="dimmed">
                Add the words in the order learners will see them. Drag the
                handle to reorder.
              </Text>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <Text size="xs" c="dimmed" className="shrink-0">
              {questionFields.length}{" "}
              {questionFields.length === 1 ? "slot" : "slots"}
            </Text>
            <Tooltip
              label="Fill in at least 2 words to shuffle"
              withArrow
              disabled={canShuffle}
            >
              <Button
                variant="default"
                size="xs"
                leftSection={<IconArrowsShuffle size={14} />}
                // data-disabled (not disabled) so the tooltip still shows on hover
                data-disabled={!canShuffle || undefined}
                onClick={(e) =>
                  canShuffle ? handleShuffle() : e.preventDefault()
                }
              >
                Shuffle
              </Button>
            </Tooltip>
          </div>
        </div>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleQuestionDragEnd}
        >
          <SortableContext
            items={questionFields.map((o) => o.id)}
            strategy={horizontalListSortingStrategy}
          >
            <div className="flex flex-wrap items-center gap-3">
              {questionFields.map((o, i) => (
                <SortableQuestionSlot
                  key={o.id}
                  id={o.id}
                  name={`data.questions.${i}.label`}
                  control={control}
                  onRemove={() => handleRemoveWord(i)}
                />
              ))}
              <Button
                variant="light"
                size="sm"
                leftSection={<IconPlus size={16} />}
                onClick={handleAddWord}
              >
                Add slots
              </Button>
            </div>
          </SortableContext>
        </DndContext>
      </Paper>

      <Paper withBorder radius="md" p="md">
        <div className="mb-4 flex items-start gap-2.5">
          <div className="flex flex-col gap-0.5">
            <Text fw={600}>Correct order</Text>
            <Text size="xs" c="dimmed">
              Drag the words into the correct order.
            </Text>
          </div>
        </div>
        {answerWords.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleAnswerDragEnd}
          >
            <SortableContext
              items={answerWords.map((w) => w.value)}
              strategy={horizontalListSortingStrategy}
            >
              <div className="flex flex-wrap items-center gap-3">
                {answerWords.map((w, i) => (
                  <SortableWord
                    key={w.value}
                    id={w.value}
                    label={w.label}
                    position={i + 1}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-gray-300 px-4 py-6 text-center dark:border-gray-600">
            <IconArrowsShuffle size={24} className="text-gray-400" />
            <Text size="sm" c="dimmed">
              Fill in the question words above to arrange the answer.
            </Text>
          </div>
        )}
      </Paper>
    </div>
  );
};

export default RearrangeForm;
