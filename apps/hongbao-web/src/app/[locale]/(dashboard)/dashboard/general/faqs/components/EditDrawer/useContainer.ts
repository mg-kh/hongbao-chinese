import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useCheckIsvalidSubmitButton from "@/hooks/useCheckIsvalidSubmitButton";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import useFaqs from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useFaqs";
import { TFaqLocale } from "@/app/[locale]/(dashboard)/dashboard/general/types/general.type";

const schema = z
  .object({
    questionEn: z.string().trim().min(1, "Question is required").max(300),
    answerEn: z.string().trim().min(1, "Answer is required").max(3000),
    questionMm: z.string().trim().max(300),
    answerMm: z.string().trim().max(3000),
    isActive: z.boolean(),
    sortOrder: z.number().int().min(0).max(9999),
  })
  .refine((v) => !v.questionMm === !v.answerMm, {
    message: "Fill in both the Myanmar question and answer, or neither",
    path: ["answerMm"],
  });
type FormField = z.infer<typeof schema>;

const INVALIDATE_KEYS = ["faq"];

const useContainer = () => {
  const { close, currentId } = useEditDrawer();
  // Which language's fields the drawer shows; both are saved together.
  const [locale, setLocale] = useState<TFaqLocale>("en");
  const form = useForm<FormField>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: {
      questionEn: "",
      answerEn: "",
      questionMm: "",
      answerMm: "",
      isActive: true,
      sortOrder: 0,
    },
  });
  const {
    handleSubmit,
    reset,
    formState: { errors },
  } = form;

  const { data: faqs, isLoading: isFetching } = useFaqs();
  const detail = currentId ? faqs.find((r) => r.id === currentId) : undefined;

  const { mutate: save, isPending } = useMutationQuery({
    url: currentId
      ? `dashboard/general/faq/${currentId}`
      : "dashboard/general/faq",
    method: currentId ? "patch" : "post",
    invalidateKeys: INVALIDATE_KEYS,
  });
  const { mutate: deleteItem, isPending: isDeletePending } = useMutationQuery({
    url: `dashboard/general/faq/${currentId}`,
    method: "delete",
    invalidateKeys: INVALIDATE_KEYS,
  });

  const handleFormSubmit = handleSubmit(
    (data) => {
      save(
        {
          ...data,
          questionMm: data.questionMm || null,
          answerMm: data.answerMm || null,
        },
        {
          onSuccess: () => {
            showSuccessNoti();
            close();
          },
          onError: (e: TErrorOptions) => showErrorNoti(e.message),
        },
      );
    },
    // Jump to the language whose fields are invalid, since they may be hidden.
    (errs) => {
      if (errs.questionEn || errs.answerEn) setLocale("en");
      else if (errs.questionMm || errs.answerMm) setLocale("mm");
    },
  );

  const handleDelete = (cb: () => void) => {
    deleteItem(
      {},
      {
        onSuccess: () => {
          showSuccessNoti();
          cb();
          close();
        },
        onError: (e: TErrorOptions) => {
          showErrorNoti(e.message);
          cb();
        },
      },
    );
  };

  useEffect(() => {
    if (currentId && detail) {
      reset({
        questionEn: detail.questionEn,
        answerEn: detail.answerEn,
        questionMm: detail.questionMm ?? "",
        answerMm: detail.answerMm ?? "",
        isActive: detail.isActive,
        sortOrder: detail.sortOrder,
      });
    }
  }, [detail, reset, currentId]);

  const { isValid } = useCheckIsvalidSubmitButton({ form, isPending });

  return {
    form,
    locale,
    setLocale,
    hasEnError: !!(errors.questionEn || errors.answerEn),
    hasMmError: !!(errors.questionMm || errors.answerMm),
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
  };
};

export default useContainer;
