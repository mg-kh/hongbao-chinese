import { Box, Group, Paper, Stack, Text } from "@mantine/core";
import { ArrowCounterClockwiseIcon, CheckIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useFormContext, useWatch } from "react-hook-form";
import QuestionTypeBadge from "@/components/MiscellaneousComponents/QuestionTypeBadge/QuestionTypeBadge";
import { decodeEscapedHtml } from "@/utils/decodeEscapedHtml";
import { normalizeRearrange } from "@/utils/normalizeRearrange";
import { QuizAnswersFormField } from "../../quiz-answers-schema";
import { QuestionType, TAnswer, TQuizQuestion } from "../../types/quiz.type";
import MatchingAnswer from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/components/QuestionCard/components/MatchingAnswer/MatchingAnswer";

interface Props {
  question: TQuizQuestion;
}

/** A - B - C … so options are referable and easier to scan. */
const optionLetter = (i: number) => String.fromCharCode(65 + i);

const QuestionCard: React.FC<Props> = ({ question }) => {
  const t = useTranslations("Learn.QuestionCard");
  const { control, setValue } = useFormContext<QuizAnswersFormField>();
  const answer = useWatch({
    control,
    name: `answers.${question.id}`,
  }) as TAnswer;

  const setAnswer = (value: TAnswer) =>
    setValue(`answers.${question.id}`, value, {
      shouldDirty: true,
      shouldValidate: true,
    });

  const isRearrange = question.type === QuestionType.REARRANGE;
  const isMatching = question.type === QuestionType.MATCHING;
  const picked = Array.isArray(answer) ? answer : [];
  // Words carry ids (legacy plain-string questions are converted), and the
  // learner's answer is the ordered list of picked word ids.
  const bank = normalizeRearrange(
    question.data.questions,
    question.data.answers,
  ).questions;
  const labelOf = (id: string) => bank.find((w) => w.value === id)?.label ?? "";

  const onSelect = (value: string) => setAnswer(value);
  const onPushWord = (id: string) => setAnswer([...picked, id]);
  const onPopWordAt = (position: number) =>
    setAnswer(picked.filter((_, i) => i !== position));

  /** A word is spent once its id has been picked. */
  const remaining = bank.filter((w) => !picked.includes(w.value));

  return (
    <Paper
      withBorder
      bdrs={20}
      p={{ base: 18, sm: 28 }}
      className="border-gray-200! bg-surface! shadow-sm!"
    >
      <Stack gap={18}>
        <Group gap={10} wrap="wrap">
          <QuestionTypeBadge size="sm" type={question.type} />
          <Text
            component="div"
            size="sm"
            c="gray.6"
            className="[&_p]:m-0!"
            dangerouslySetInnerHTML={{
              __html: decodeEscapedHtml(question.title),
            }}
          />
        </Group>

        {question.data.question && (
          <div
            className="text-lg! sm:text-2xl! leading-snug! text-gray-900! [&_p]:m-0!"
            dangerouslySetInnerHTML={{
              __html: decodeEscapedHtml(question.data.question),
            }}
          />
        )}

        {isMatching ? (
          <MatchingAnswer
            question={question}
            answer={answer}
            setAnswer={setAnswer}
          />
        ) : isRearrange ? (
          <Stack gap={14}>
            {/* the sentence being built - tap a word to send it back */}
            <Box
              className={`min-h-[64px]! rounded-2xl! border-2! border-dashed! p-3! transition-colors! duration-200! ${
                picked.length
                  ? "border-hongbao-red-200! bg-hongbao-cream-50/50!"
                  : "border-gray-200! bg-gray-50/60!"
              }`}
            >
              {picked.length === 0 ? (
                <Text size="sm" c="gray.5" className="p-2!">
                  {t("rearrange_hint")}
                </Text>
              ) : (
                <Group gap={8} wrap="wrap">
                  {picked.map((id, i) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onPopWordAt(i)}
                      className="rounded-xl! bg-hongbao-red-600! px-3.5! py-2! text-sm! font-semibold! text-white! cursor-pointer! transition-transform! duration-150! hover:-translate-y-0.5! active:scale-95!"
                    >
                      {labelOf(id)}
                    </button>
                  ))}
                </Group>
              )}
            </Box>

            {remaining.length > 0 && (
              <Group gap={8} wrap="wrap">
                {remaining.map((word) => (
                  <button
                    key={word.value}
                    type="button"
                    onClick={() => onPushWord(word.value)}
                    className="rounded-xl! border! border-gray-200! bg-surface! px-3.5! py-2! text-sm! font-semibold! text-gray-700! cursor-pointer! transition-all! duration-150! hover:border-hongbao-red-300! hover:text-hongbao-red-600! dark:hover:text-night-red! active:scale-95!"
                  >
                    {word.label}
                  </button>
                ))}
              </Group>
            )}

            {picked.length > 0 && (
              <button
                type="button"
                onClick={() => onPopWordAt(picked.length - 1)}
                className="flex! items-center! gap-1.5! w-fit! text-xs! font-semibold! text-gray-500! cursor-pointer! transition-colors! duration-150! hover:text-hongbao-red-600! dark:hover:text-night-red!"
              >
                <ArrowCounterClockwiseIcon size={13} weight="bold" />
                {t("undo_last_word")}
              </button>
            )}
          </Stack>
        ) : (
          <Stack gap={10}>
            {(question.data.options || []).map((option, i) => {
              const selected = answer === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onSelect(option.value)}
                  aria-pressed={selected}
                  className={`flex! items-center! gap-3! w-full! appearance-none! overflow-visible! text-left! rounded-2xl! border! px-4! py-3.5! cursor-pointer! transition-all! duration-200! ease-out! ${
                    selected
                      ? "border-hongbao-red-500! bg-hongbao-cream-50! ring-1! ring-hongbao-red-300!"
                      : "border-gray-200! bg-surface! hover:border-hongbao-red-200! hover:bg-gray-50!"
                  }`}
                >
                  <Box
                    className={`flex! items-center! justify-center! shrink-0! w-8! h-8! rounded-lg! text-xs! font-bold! transition-colors! duration-200! ${
                      selected
                        ? "bg-hongbao-red-600! text-white!"
                        : "bg-gray-100! text-gray-500!"
                    }`}
                  >
                    {selected ? (
                      <CheckIcon size={15} weight="bold" />
                    ) : (
                      optionLetter(i)
                    )}
                  </Box>
                  <Text
                    component="div"
                    className="flex-1! leading-snug! [&_p]:m-0!"
                    dangerouslySetInnerHTML={{
                      __html: decodeEscapedHtml(option.label),
                    }}
                  />
                </button>
              );
            })}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
};

export default QuestionCard;
