import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useCheckIsvalidSubmitButton from "@/hooks/useCheckIsvalidSubmitButton";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { apiErrorMessage } from "@/utils/apiErrorMessage";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  MAX_PLAN_INCLUDE_LENGTH,
  MAX_PLAN_INCLUDES,
  MAX_PLAN_MONTHS,
  type CreateSubscriptionPlanRequest,
} from "@repo/shared";
import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import useSubscriptionPlans, {
  SUBSCRIPTION_PLAN_KEY,
} from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useSubscriptionPlans";
import { PROMOTION_KEYS } from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";

// NumberInput emits strings for partial input such as "01", so coerce.
const wholeNumber = () =>
  z.coerce.number<string | number>().int("Whole numbers only");

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  description: z.string().trim().max(500),
  // Objects because useFieldArray can't hold plain strings.
  includes: z
    .array(
      z.object({
        text: z
          .string()
          .trim()
          .max(
            MAX_PLAN_INCLUDE_LENGTH,
            `At most ${MAX_PLAN_INCLUDE_LENGTH} characters`,
          ),
      }),
    )
    .max(MAX_PLAN_INCLUDES),
  months: wholeNumber()
    .min(1, "At least 1 month")
    .max(MAX_PLAN_MONTHS, `At most ${MAX_PLAN_MONTHS} months`),
  price: wholeNumber().min(1, "Must be greater than 0"),
  isActive: z.boolean(),
  isPopular: z.boolean(),
  sortOrder: wholeNumber().min(0).max(9999),
});
type FormInput = z.input<typeof schema>;
type FormField = z.output<typeof schema>;

/** Starting "What's included" lines for a new plan. */
const DEFAULT_INCLUDES = [
  "All courses, videos and quizzes",
  "All HSK mock tests",
  "All flashcards, with Memo Space and Flash Map",
].map((text) => ({ text }));

// Plan names and prices also show on promotions and promo codes.
const INVALIDATE_KEYS = [
  SUBSCRIPTION_PLAN_KEY,
  PROMOTION_KEYS.detail,
  PROMOTION_KEYS.plans,
  "promoCode",
];

const useContainer = () => {
  const { close, currentId } = useEditDrawer();
  const form = useForm<FormInput, unknown, FormField>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      includes: currentId ? [] : DEFAULT_INCLUDES,
      months: 1,
      price: "",
      isActive: true,
      isPopular: false,
      sortOrder: 0,
    },
  });
  const { control, handleSubmit, reset } = form;
  const {
    fields: includeFields,
    append: appendInclude,
    remove: removeInclude,
  } = useFieldArray({ control, name: "includes" });

  // The list already holds every field the form needs.
  const { data: plans, isLoading: isFetching } = useSubscriptionPlans();
  const detail = currentId ? plans.find((p) => p.id === currentId) : undefined;

  const { mutate: save, isPending } = useMutationQuery<
    unknown,
    CreateSubscriptionPlanRequest
  >({
    url: currentId
      ? `dashboard/subscription-plan/${currentId}`
      : "dashboard/subscription-plan",
    method: currentId ? "patch" : "post",
    invalidateKeys: INVALIDATE_KEYS,
  });
  const { mutate: deleteItem, isPending: isDeletePending } = useMutationQuery({
    url: `dashboard/subscription-plan/${currentId}`,
    method: "delete",
    invalidateKeys: INVALIDATE_KEYS,
  });

  const handleFormSubmit = handleSubmit((data) => {
    save(
      {
        ...data,
        description: data.description || null,
        // Rows left blank are dropped.
        includes: data.includes.map((i) => i.text).filter(Boolean),
      },
      {
        onSuccess: () => {
          showSuccessNoti();
          close();
        },
        onError: (e) => showErrorNoti(apiErrorMessage(e)),
      },
    );
  });

  const handleDelete = (cb: () => void) => {
    deleteItem(
      {},
      {
        onSuccess: () => {
          showSuccessNoti();
          cb();
          close();
        },
        onError: (e) => {
          // e.g. "Promo codes are limited to this plan..."
          showErrorNoti(apiErrorMessage(e));
          cb();
        },
      },
    );
  };

  useEffect(() => {
    if (!detail) return;
    reset({
      name: detail.name,
      description: detail.description ?? "",
      includes: detail.includes.map((text) => ({ text })),
      months: detail.months,
      price: detail.price,
      isActive: detail.isActive,
      isPopular: detail.isPopular,
      sortOrder: detail.sortOrder,
    });
  }, [detail, reset]);

  const { isValid } = useCheckIsvalidSubmitButton({ form, isPending });

  return {
    form,
    includeFields,
    canAddInclude: includeFields.length < MAX_PLAN_INCLUDES,
    addInclude: () => appendInclude({ text: "" }),
    removeInclude,
    orderCount: detail?.orderCount ?? 0,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
  };
};

export default useContainer;
