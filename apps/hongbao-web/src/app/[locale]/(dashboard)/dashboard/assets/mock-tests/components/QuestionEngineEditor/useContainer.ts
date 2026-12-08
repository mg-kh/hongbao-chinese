import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { useRouter } from "@/i18n/navigation";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import { isEmpty, isUndefined } from "lodash";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { TQuestion } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/types/question.type";
import { QuestionType } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/components/QuestionTypeSelector/QuestionTypeSelector";
import {
  QuizFormField,
  QuizMatchingQuestion,
  QuizSchema,
  getEmptyMatchingOptions,
  getEmptyMatchingQuestions,
  getEmptyValues,
  getFirstErrorMessage,
} from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/quiz-editor-schema";
import { normalizeRearrange } from "@/utils/normalizeRearrange";
import { normalizeTrueOrFalse } from "@/utils/normalizeTrueOrFalse";
import { normalizeMultipleChoice } from "@/utils/normalizeMultipleChoice";
import { nanoid } from "nanoid";
import { TQuestionEditorConfig } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/components/QuestionEngineEditor/types";

const useContainer = (config?: TQuestionEditorConfig) => {
  const { mockTestId, quizzId, sectionId, questionId } = useParams();
  const router = useRouter();
  const currentQuestionId = questionId?.[0];
  const isEdit = !!currentQuestionId;

  // Mock-test quiz questions, filed under a section when there is one.
  const hasSection = !isUndefined(sectionId);
  const { detailUrl, saveUrl, payload, backHref }: TQuestionEditorConfig =
    config ?? {
      detailUrl: (id) => `dashboard/question/${id}`,
      saveUrl: (id) => (id ? `dashboard/question/${id}` : `dashboard/question`),
      payload: hasSection ? { sectionId } : { quizId: quizzId },
      backHref: hasSection
        ? `/dashboard/assets/mock-tests/${mockTestId}/quizzes/${quizzId}/${sectionId}`
        : `/dashboard/assets/mock-tests/${mockTestId}/quizzes/${quizzId}/questions`,
    };

  const form = useForm<QuizFormField>({
    mode: "onChange",
    resolver: zodResolver(QuizSchema),
    defaultValues: getEmptyValues(
      config?.types?.[0] ?? QuestionType.MULTIPLE_CHOICES,
    ),
  });

  const { handleSubmit, reset } = form;

  const { data: questionDetail, isLoading } = useApiQuery<
    { data: TQuestion },
    TQuestion
  >({
    url: detailUrl(currentQuestionId ?? ""),
    enabled: isEdit,
    select: (data) => data?.data,
  });
  const { mutate: save } = useMutationQuery({
    url: saveUrl(currentQuestionId),
    method: isEdit ? "patch" : "post",
  });

  const handleFormSubmit = handleSubmit(
    (data) => {
      save(
        {
          ...payload,
          type: data?.type,
          title: data?.title,
          data: data?.data,
        },
        {
          onSuccess: () => {
            showSuccessNoti();
            router.push(backHref);
          },
          onError: (e: TErrorOptions) => {
            showErrorNoti(e.message);
          },
        },
      );
    },
    (errors) => {
      showErrorNoti(
        getFirstErrorMessage(errors) ?? "Please fill in all required fields",
      );
    },
  );

  useEffect(() => {
    if (isEdit) {
      if (!isEmpty(questionDetail)) {
        switch (questionDetail?.type) {
          case QuestionType.MULTIPLE_CHOICES:
            reset({
              type: QuestionType.MULTIPLE_CHOICES,
              title: questionDetail?.title,
              data: {
                // Shared optional prompt. Legacy single-question data kept its
                // block text in `data.question`, which moves into the block.
                question: Array.isArray(questionDetail?.data?.questions)
                  ? (questionDetail?.data?.question ?? "")
                  : "",
                // Legacy single-question data becomes a one-block list.
                questions: normalizeMultipleChoice(questionDetail?.data, () =>
                  nanoid(),
                ),
              },
            });
            break;
          case QuestionType.TRUE_OR_FALSE:
            reset({
              type: QuestionType.TRUE_OR_FALSE,
              title: questionDetail?.title,
              data: {
                question: questionDetail?.data?.question,
                ...normalizeTrueOrFalse(
                  questionDetail?.data?.options,
                  questionDetail?.data?.answer,
                  () => nanoid(),
                ),
              },
            });
            break;
          case QuestionType.REARRANGE:
            reset({
              type: QuestionType.REARRANGE,
              title: questionDetail?.title,
              data: {
                question: questionDetail?.data?.question ?? "",
                ...normalizeRearrange(
                  questionDetail?.data?.questions,
                  questionDetail?.data?.answers,
                ),
              },
            });
            break;
          case QuestionType.MATCHING:
            reset({
              type: QuestionType.MATCHING,
              title: questionDetail?.title,
              data: {
                question: questionDetail?.data?.question,
                options: isEmpty(questionDetail?.data?.options)
                  ? getEmptyMatchingOptions()
                  : (questionDetail?.data?.options as string[]),
                questions: isEmpty(questionDetail?.data?.questions)
                  ? getEmptyMatchingQuestions()
                  : (questionDetail?.data?.questions as QuizMatchingQuestion[]),
              },
            });
            break;
          case QuestionType.FILL_IN_THE_BLANK:
            reset({
              type: QuestionType.FILL_IN_THE_BLANK,
              title: questionDetail?.title,
              data: {
                question: questionDetail?.data?.question ?? "",
                answer: questionDetail?.data?.answer ?? "",
              },
            });
            break;
        }
      }
    }
  }, [questionDetail, reset, isEdit]);

  return {
    form,
    handleFormSubmit,
    isLoading,
    backHref,
  };
};

export default useContainer;
