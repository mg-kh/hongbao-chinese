import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useCheckIsvalidSubmitButton from "@/hooks/useCheckIsvalidSubmitButton";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import dayjs from "dayjs";
import { map } from "lodash";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import useSubscriptionPlans from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useSubscriptionPlans";
import { TPromoCodeRes } from "@/app/[locale]/(dashboard)/dashboard/promotion/generate-promo-codes/types/promo-code.type";

const schema = z.object({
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
    // Empty = the code works on every plan.
    planIds: z.array(z.string()),
  });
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
      planIds: [],
    },
  });
  const { handleSubmit, reset } = form;
  const { data: plans } = useSubscriptionPlans();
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
    const { dateRange, ...rest } = data;
    const [startDate, endDate] = dateRange;
    save(
      {
        ...rest,
        // Valid from the start of the first day through the end of the last.
        startsAt: dayjs(startDate).startOf("day").toISOString(),
        expiresAt: dayjs(endDate).endOf("day").toISOString(),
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
        planIds: map(promoCodeDetail.plans, "id"),
      });
    }
  }, [promoCodeDetail, reset, currentId]);

  const { isValid } = useCheckIsvalidSubmitButton({ form, isPending });

  return {
    handleFormSubmit,
    handleDelete,
    form,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    planOptions: map(plans, (p) => ({
      value: p.id,
      label: p.isActive ? p.name : `${p.name} (off)`,
    })),
  };
};

export default useContainer;
