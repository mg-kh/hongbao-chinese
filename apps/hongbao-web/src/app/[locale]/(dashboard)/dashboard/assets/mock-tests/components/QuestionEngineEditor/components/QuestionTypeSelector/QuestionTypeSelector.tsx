import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { QUESTION_TYPE_ILLUSTRATIONS } from "@/components/icons/questionTypeIllustrations";
import { cn } from "@/utils/cn";
import { Carousel } from "@mantine/carousel";
import "@mantine/carousel/styles.css";
import { Group, Radio, Text } from "@mantine/core";
import { Controller } from "react-hook-form";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionTypeSelector/useContainer";
import { QuestionType } from "@repo/shared";
import { getEmptyValues } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/quiz-editor-schema";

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
  {
    label: "Fill in the Blank",
    value: QuestionType.FILL_IN_THE_BLANK,
  },
];

interface Props {
  /** Types to offer (default: all), shown in the usual order. */
  types?: QuestionType[];
}

const QuestionTypeSelector: React.FC<Props> = ({ types }) => {
  const offered = types
    ? questionTypes.filter((q) => types.includes(q.value))
    : questionTypes;
  const { control, reset, setEmbla } = useContainer({
    types: offered.map((q) => q.value),
  });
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
              {/* One row of type cards; arrows sit in the side gutters, outside the slides. */}
              <Carousel
                slideSize={{ base: "85%", xs: "50%", sm: "33.333%", md: "25%" }}
                slideGap="sm"
                controlSize={28}
                controlsOffset={0}
                getEmblaApi={setEmbla}
                emblaOptions={{
                  align: "start",
                  containScroll: "trimSnaps",
                  dragFree: true,
                  slidesToScroll: 1,
                }}
                classNames={{
                  // Gutters as wide as an arrow (28px) + a little breathing room.
                  root: "px-9!",
                  control:
                    "shadow-sm! data-[inactive]:pointer-events-none! data-[inactive]:opacity-40!",
                }}
              >
                {offered.map((q) => {
                  const selected = value === q.value;
                  const { illustration: Illustration, tile } =
                    QUESTION_TYPE_ILLUSTRATIONS[q.value];
                  return (
                    <Carousel.Slide key={q.value}>
                      <Radio.Card
                        p={8}
                        bdrs={12}
                        value={q.value}
                        className={cn(
                          "h-full! border-2! transition-colors! duration-200!",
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
                    </Carousel.Slide>
                  );
                })}
              </Carousel>
            </Radio.Group>
          );
        }}
      />
    </FormSectionWrapper>
  );
};

export default QuestionTypeSelector;
