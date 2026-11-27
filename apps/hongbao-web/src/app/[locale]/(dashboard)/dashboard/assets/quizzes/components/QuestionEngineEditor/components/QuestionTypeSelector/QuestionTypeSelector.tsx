import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { QUESTION_TYPE_ILLUSTRATIONS } from "@/components/icons/questionTypeIllustrations";
import { cn } from "@/utils/cn";
import { Group, Radio, SimpleGrid, Text } from "@mantine/core";
import { Controller, useFormContext } from "react-hook-form";
import { QuestionType } from "@repo/shared";
import { getEmptyValues } from "../../quiz-editor-schema";

export { QuestionType };

const questionTypes = [
  {
    label: "Multiple Choice",
    value: QuestionType.MULTIPLE_CHOICES,
  },
  {
    label: "True Or False",
    value: QuestionType.TRUE_OR_FALSE,
  },
  {
    label: "Re-arrange",
    value: QuestionType.REARRANGE,
  },
  {
    label: "Matching",
    value: QuestionType.MATCHING,
  },
];

const QuestionTypeSelector = () => {
  const { control, reset } = useFormContext();
  return (
    <FormSectionWrapper sectionTitle="Choose Question type">
      <Controller
        name="type"
        control={control}
        render={({ field: { onChange, value } }) => {
          return (
            <Radio.Group
              value={value}
              onChange={(v) => {
                onChange(v);
                reset(getEmptyValues(v as QuestionType));
              }}
            >
              <SimpleGrid cols={{ base: 1, xs: 2, sm: 3, md: 4 }}>
                {questionTypes?.map((q) => {
                  const selected = value === q.value;
                  const { illustration: Illustration, tile } =
                    QUESTION_TYPE_ILLUSTRATIONS[q.value];
                  return (
                    <Radio.Card
                      key={q.value}
                      p={8}
                      bdrs={12}
                      value={q.value}
                      className={cn(
                        "border-2! transition-colors! duration-200!",
                        selected
                          ? "border-blue-500! bg-blue-50/40!"
                          : "border-gray-100! hover:border-gray-300!",
                      )}
                    >
                      <Group wrap="nowrap" gap={12}>
                        <div
                          className={cn(
                            "flex! h-12! w-[76px]! shrink-0! items-center! justify-center! rounded-md! p-1.5!",
                            tile,
                          )}
                        >
                          <Illustration className="h-full! w-full!" />
                        </div>
                        <Text
                          fw={"bold"}
                          size="sm"
                          c={selected ? "blue.7" : undefined}
                        >
                          {q.label}
                        </Text>
                      </Group>
                    </Radio.Card>
                  );
                })}
              </SimpleGrid>
            </Radio.Group>
          );
        }}
      />
    </FormSectionWrapper>
  );
};

export default QuestionTypeSelector;
