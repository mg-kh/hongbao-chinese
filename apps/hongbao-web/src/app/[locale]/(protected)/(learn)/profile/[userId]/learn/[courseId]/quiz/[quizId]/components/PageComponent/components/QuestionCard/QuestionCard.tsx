import { Box, Group, Paper, Stack, Text } from "@mantine/core";
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useFormContext, useWatch } from "react-hook-form";
import QuestionTypeBadge from "@/components/MiscellaneousComponents/QuestionTypeBadge/QuestionTypeBadge";
import { decodeEscapedHtml } from "@/utils/decodeEscapedHtml";
import { normalizeRearrange } from "@/utils/normalizeRearrange";
import { htmlToPlainText } from "@/utils/questionPreview";
import { QuizAnswersFormField } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/quiz-answers-schema";
import { QuestionType, TAnswer, TQuizQuestion } from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/types/quiz.type";
import FillInTheBlankAnswer from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/components/QuestionCard/components/FillInTheBlankAnswer/FillInTheBlankAnswer";
import MultipleChoiceAnswer from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/components/QuestionCard/components/MultipleChoiceAnswer/MultipleChoiceAnswer";
import ChoiceOption from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/components/QuestionCard/components/ChoiceOption/ChoiceOption";
import MatchingAnswer from "@/app/[locale]/(protected)/(learn)/profile/[userId]/learn/[courseId]/quiz/[quizId]/components/PageComponent/components/QuestionCard/components/MatchingAnswer/MatchingAnswer";

interface Props {
  question: TQuizQuestion;
  /** Denser layout for long exams (mock tests). */
  compact?: boolean;
}

const QuestionCard: React.FC<Props> = ({
  question,
  compact = false,
}) => {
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

  // An optional rich-text question that was typed then cleared is saved as
  // empty markup like "<p></p>"; skip it so it doesn't leave a gap.
  const questionHtml = question.data.question;
  const hasQuestion =
    !!questionHtml &&
    (!!htmlToPlainText(questionHtml) ||
      /<(img|audio|video|iframe)\b/i.test(questionHtml));

  const isRearrange = question.type === QuestionType.REARRANGE;
  const isMatching = question.type === QuestionType.MATCHING;
  const isFillInTheBlank = question.type === QuestionType.FILL_IN_THE_BLANK;
  const isMultipleChoice = question.type === QuestionType.MULTIPLE_CHOICES;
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
      bdrs={compact ? 14 : 20}
      p={compact ? { base: 14, sm: 18 } : { base: 18, sm: 28 }}
      className={`border-gray-200! bg-surface! ${compact ? "" : "shadow-sm!"}`}
    >
      <Stack gap={compact ? 12 : 18}>
        <Group gap={compact ? 8 : 10} wrap="wrap">
          <QuestionTypeBadge
            size={compact ? "xs" : "sm"}
            type={question.type}
          />
          <Text
            component="div"
            size="sm"
            c="gray.6"
            className="[&_p]:m-0! whitespace-pre-wrap!"
            dangerouslySetInnerHTML={{
              __html: decodeEscapedHtml(question.title),
            }}
          />
        </Group>

        {hasQuestion && questionHtml && (
          <div
            className="rte-content text-gray-900!"
            dangerouslySetInnerHTML={{
              __html: decodeEscapedHtml(questionHtml),
            }}
          />
        )}

        {isMultipleChoice ? (
          <MultipleChoiceAnswer
            question={question}
            answer={answer}
            setAnswer={setAnswer}
            compact={compact}
          />
        ) : isFillInTheBlank ? (
          <FillInTheBlankAnswer
            answer={answer}
            setAnswer={setAnswer}
            compact={compact}
          />
        ) : isMatching ? (
          <MatchingAnswer
            question={question}
            answer={answer}
            setAnswer={setAnswer}
            compact={compact}
          />
        ) : isRearrange ? (
          <Stack gap={compact ? 10 : 14}>
            {/* the sentence being built - tap a word to send it back */}
            <Box
              className={`${compact ? "min-h-[48px]! rounded-xl! p-2!" : "min-h-[64px]! rounded-2xl! p-3!"} border-2! border-dashed! transition-colors! duration-200! ${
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
                <Group gap={compact ? 6 : 8} wrap="wrap">
                  {picked.map((id, i) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onPopWordAt(i)}
                      className={`${compact ? "rounded-lg! px-2.5! py-1.5!" : "rounded-xl! px-3.5! py-2!"} bg-hongbao-red-600! text-sm! font-semibold! text-white! cursor-pointer! transition-transform! duration-150! hover:-translate-y-0.5! active:scale-95!`}
                    >
                      {labelOf(id)}
                    </button>
                  ))}
                </Group>
              )}
            </Box>

            {remaining.length > 0 && (
              <Group gap={compact ? 6 : 8} wrap="wrap">
                {remaining.map((word) => (
                  <button
                    key={word.value}
                    type="button"
                    onClick={() => onPushWord(word.value)}
                    className={`${compact ? "rounded-lg! px-2.5! py-1.5!" : "rounded-xl! px-3.5! py-2!"} border! border-gray-200! bg-surface! text-sm! font-semibold! text-gray-700! cursor-pointer! transition-all! duration-150! hover:border-hongbao-red-300! hover:text-hongbao-red-600! dark:hover:text-night-red! active:scale-95!`}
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
          <div
            className={
              compact
                ? "grid! grid-cols-1! gap-2! sm:grid-cols-2!"
                : "flex! flex-col! gap-2.5!"
            }
          >
            {(question.data.options || []).map((option, i) => (
              <ChoiceOption
                key={option.value}
                index={i}
                label={option.label}
                selected={answer === option.value}
                onClick={() => onSelect(option.value)}
                compact={compact}
              />
            ))}
          </div>
        )}
      </Stack>
    </Paper>
  );
};

export default QuestionCard;
