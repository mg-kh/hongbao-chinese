import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useCheckIsvalidSubmitButton from "@/hooks/useCheckIsvalidSubmitButton";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import dayjs from "dayjs";
import { compact, map } from "lodash";
import { useEffect } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import useCourse from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useCourses";
import useFlashcards from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useFlashcards";
import useMockTests from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useMockTests";
import { TPromoCodeRes } from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/types/promo-code.type";

const schema = z
  .object({
    code: z.string().min(1),
    // Optional: the API stores it as nullable.
    description: z.string(),
    discountType: z.enum(["PERCENTAGE", "FIXED"]),
    // NumberInput emits a string for partial input such as "010" or "1.",
    // so coerce instead of rejecting it as "expected number".
    discountValue: z.coerce
      .number<string | number>()
      .positive("Must be greater than 0"),
    usageLimit: z.coerce.number<string | number>().int().min(1),
    perUserLimit: z.coerce.number<string | number>().int().min(1),
    isActive: z.boolean(),
    // [start, end] as "YYYY-MM-DD"; both ends are required.
    dateRange: z
      .tuple([z.string().nullable(), z.string().nullable()])
      .refine(([start, end]) => !!start && !!end, {
        message: "Select a start and end date",
      }),
    // Rows may be left blank; blanks are dropped on submit. At least one
    // product (of any type) must be attached.
    courses: z.array(z.object({ courseId: z.string().nullish() })),
    mockTests: z.array(z.object({ mockTestId: z.string().nullish() })),
    flashcards: z.array(z.object({ flashcardId: z.string().nullish() })),
  })
  .refine(
    (v) =>
      [
        ...map(v.courses, "courseId"),
        ...map(v.mockTests, "mockTestId"),
        ...map(v.flashcards, "flashcardId"),
      ].some(Boolean),
    { message: "Attach at least one product", path: ["courses"] },
  );
type FormInput = z.input<typeof schema>;
type FormField = z.output<typeof schema>;

const toDateValue = (iso?: string | null) =>
  iso ? dayjs(iso).format("YYYY-MM-DD") : null;

const useContainer = () => {
  const { close, currentId } = useEditDrawer();
  const form = useForm<FormInput, unknown, FormField>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: {
      code: "",
      description: "",
      discountType: "PERCENTAGE",
      // Empty (not 0) so the placeholder shows it still needs a value; 0 would
      // look filled in yet fail the "> 0" rule without showing an error.
      discountValue: "",
      usageLimit: 1,
      perUserLimit: 1,
      isActive: true,
      dateRange: [null, null],
      courses: [{ courseId: "" }],
      mockTests: [{ mockTestId: "" }],
      flashcards: [{ flashcardId: "" }],
    },
  });
  const { control, handleSubmit, reset } = form;
  const {
    fields: courseFields,
    append: appendCourse,
    remove: removeCourse,
  } = useFieldArray({
    control,
    name: "courses" as never,
  });
  const {
    fields: mockTestFields,
    append: appendMockTest,
    remove: removeMockTest,
  } = useFieldArray({
    control,
    name: "mockTests" as never,
  });
  const {
    fields: flashcardFields,
    append: appendFlashcard,
    remove: removeFlashcard,
  } = useFieldArray({
    control,
    name: "flashcards" as never,
  });
  const { data: courseRes } = useCourse();
  const { data: mockTestRes } = useMockTests();
  const { data: flashcardRes } = useFlashcards();
  const { data: promoCodeDetail, isFetching } = useApiQuery<
    { data: TPromoCodeRes },
    TPromoCodeRes
  >({
    url: `dashboard/promo-code/${currentId}`,
    enabled: !!currentId,
    select: (data) => data?.data,
  });
  const { mutate: save, isPending } = useMutationQuery({
    url: currentId
      ? `dashboard/promo-code/${currentId}`
      : `dashboard/promo-code`,
    method: currentId ? "patch" : "post",
    invalidateKeys: ["promoCode"],
  });
  const { mutate: deleteItem, isPending: isDeletePending } = useMutationQuery({
    url: `dashboard/promo-code/${currentId}`,
    method: "delete",
    invalidateKeys: ["promoCode"],
  });

  const handleFormSubmit = handleSubmit((data) => {
    const { courses, mockTests, flashcards, dateRange, ...rest } = data;
    const [startDate, endDate] = dateRange;
    save(
      {
        ...rest,
        // Valid from the start of the first day through the end of the last.
        startsAt: dayjs(startDate).startOf("day").toISOString(),
        expiresAt: dayjs(endDate).endOf("day").toISOString(),
        courseIds: compact(map(courses, (c) => c.courseId)),
        mockTestIds: compact(map(mockTests, (m) => m.mockTestId)),
        flashcardIds: compact(map(flashcards, (f) => f.flashcardId)),
      },
      {
        onSuccess: () => {
          showSuccessNoti();
          close();
        },
        onError: (e: TErrorOptions) => {
          showErrorNoti(e.message);
        },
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
          showErrorNoti(e.message);
        },
      },
    );
  };

  useEffect(() => {
    if (currentId && promoCodeDetail) {
      const courseIds =
        promoCodeDetail.courseIds ?? map(promoCodeDetail.courses, (c) => c.id);
      const mockTestIds = map(promoCodeDetail.mockTests, (m) => m.id);
      const flashcardIds = map(promoCodeDetail.flashcards, (f) => f.id);
      reset({
        code: promoCodeDetail.code || "",
        description: promoCodeDetail.description ?? "",
        discountType: promoCodeDetail.discountType || "PERCENTAGE",
        discountValue: promoCodeDetail.discountValue ?? 0,
        usageLimit: promoCodeDetail.usageLimit || 1,
        perUserLimit: promoCodeDetail.perUserLimit || 1,
        isActive: promoCodeDetail.isActive ?? true,
        dateRange: [
          // Older promo codes only have an expiry; start them from creation.
          toDateValue(promoCodeDetail.startsAt ?? promoCodeDetail.createdAt),
          toDateValue(promoCodeDetail.expiresAt),
        ],
        courses: courseIds.length
          ? map(courseIds, (id) => ({ courseId: id }))
          : [{ courseId: "" }],
        mockTests: mockTestIds.length
          ? map(mockTestIds, (id) => ({ mockTestId: id }))
          : [{ mockTestId: "" }],
        flashcards: flashcardIds.length
          ? map(flashcardIds, (id) => ({ flashcardId: id }))
          : [{ flashcardId: "" }],
      });
    }
  }, [promoCodeDetail, reset, currentId]);

  const { isValid } = useCheckIsvalidSubmitButton({ form, isPending });

  // The "attach at least one product" rule is a root-level refine, so RHF only
  // surfaces its error after the course rows change. Derive it from the values
  // instead, so it shows whenever it is what keeps the form invalid.
  const [courses, mockTests, flashcards] = useWatch({
    control,
    name: ["courses", "mockTests", "flashcards"],
  });
  const hasProduct = [
    ...map(courses, "courseId"),
    ...map(mockTests, "mockTestId"),
    ...map(flashcards, "flashcardId"),
  ].some(Boolean);
  const attachError =
    form.formState.isDirty && !hasProduct
      ? "Attach at least one product"
      : undefined;

  return {
    handleFormSubmit,
    handleDelete,
    form,
    courseFields,
    appendCourse,
    removeCourse,
    mockTestFields,
    appendMockTest,
    removeMockTest,
    flashcardFields,
    appendFlashcard,
    removeFlashcard,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    attachError,
    courseRes,
    mockTestRes,
    flashcardRes,
  };
};

export default useContainer;
