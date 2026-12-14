import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useCheckIsvalidSubmitButton from "@/hooks/useCheckIsvalidSubmitButton";
import { useRouter } from "@/i18n/navigation";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { PROMOTIONS, PROMOTION_DETAIL } from "@/constants/DashboardRoutes";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  PromotionType,
  type CreatePromotionRequest,
  type PromotionDetail,
} from "@repo/shared";
import dayjs from "dayjs";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { PROMOTION_KEYS } from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";

const schema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(120),
    description: z.string().max(500),
    discountType: z.enum(PromotionType),
    // NumberInput emits strings for partial input such as "01".
    discountValue: z.coerce
      .number<string | number>()
      .int("Whole numbers only")
      .min(0),
    isActive: z.boolean(),
    // "YYYY-MM-DD HH:mm:ss" from the picker; null = open-ended.
    startsAt: z.string().nullable(),
    endsAt: z.string().nullable(),
  })
  .superRefine((v, ctx) => {
    if (v.discountType === PromotionType.AMOUNT_OFF && v.discountValue < 1) {
      ctx.addIssue({
        code: "custom",
        path: ["discountValue"],
        message: "Amount off must be at least 1 MMK",
      });
    }
    if (
      v.discountType === PromotionType.PERCENTAGE &&
      (v.discountValue < 1 || v.discountValue > 99)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["discountValue"],
        message: "Percent off must be between 1 and 99",
      });
    }
    if (v.startsAt && v.endsAt && !dayjs(v.endsAt).isAfter(v.startsAt)) {
      ctx.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "End must be after the start",
      });
    }
  });
type FormInput = z.input<typeof schema>;
type FormField = z.output<typeof schema>;

const toIso = (value: string | null) =>
  value ? dayjs(value).toISOString() : null;
const toPickerValue = (iso: string | null) =>
  iso ? dayjs(iso).format("YYYY-MM-DD HH:mm:ss") : null;

const EMPTY: FormInput = {
  name: "",
  description: "",
  discountType: PromotionType.PERCENTAGE,
  discountValue: "",
  isActive: true,
  startsAt: null,
  endsAt: null,
};

const useContainer = () => {
  const router = useRouter();
  const { close, currentId } = useEditDrawer();
  const isEdit = !!currentId;

  const form = useForm<FormInput, unknown, FormField>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  });
  const { control, handleSubmit, reset } = form;
  const discountType = useWatch({ control, name: "discountType" });

  // Same key as the detail page, so opening the drawer there costs no request.
  const { data: detail, isFetching } = useApiQuery<
    { data: PromotionDetail },
    PromotionDetail
  >({
    url: `dashboard/promotion/${currentId}`,
    key: [PROMOTION_KEYS.detail, currentId],
    enabled: isEdit,
    select: (res) => res?.data,
  });

  const { mutate: save, isPending } = useMutationQuery<
    { data: { id: string } },
    CreatePromotionRequest
  >({
    url: isEdit ? `dashboard/promotion/${currentId}` : "dashboard/promotion",
    method: isEdit ? "patch" : "post",
    invalidateKeys: [
      PROMOTION_KEYS.list,
      PROMOTION_KEYS.detail,
      PROMOTION_KEYS.products,
    ],
  });
  const { mutate: deletePromotion, isPending: isDeletePending } =
    useMutationQuery({
      url: `dashboard/promotion/${currentId}`,
      method: "delete",
      invalidateKeys: [PROMOTION_KEYS.list, PROMOTION_KEYS.products],
    });

  const handleFormSubmit = handleSubmit((data) => {
    save(
      {
        ...data,
        description: data.description.trim() || null,
        startsAt: toIso(data.startsAt),
        endsAt: toIso(data.endsAt),
      },
      {
        onSuccess: (res) => {
          showSuccessNoti();
          close();
          // New promotions open on their page so products can be added.
          if (!isEdit && res?.data?.id) {
            router.push(PROMOTION_DETAIL(res.data.id));
          }
        },
        onError: (e: TErrorOptions) => showErrorNoti(e.message),
      },
    );
  });

  const handleDelete = (cb: () => void) => {
    deletePromotion(
      {},
      {
        onSuccess: () => {
          showSuccessNoti("Promotion deleted");
          cb();
          close();
          router.push(PROMOTIONS);
        },
        onError: (e) => showErrorNoti(e.message),
      },
    );
  };

  useEffect(() => {
    if (!isEdit || !detail) return;
    reset({
      name: detail.name,
      description: detail.description ?? "",
      discountType: detail.discountType,
      discountValue: detail.discountValue,
      isActive: detail.isActive,
      startsAt: toPickerValue(detail.startsAt),
      endsAt: toPickerValue(detail.endsAt),
    });
  }, [detail, isEdit, reset]);

  const { isValid } = useCheckIsvalidSubmitButton({ form, isPending });

  return {
    form,
    isEdit,
    discountType,
    handleFormSubmit,
    handleDelete,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
  };
};

export default useContainer;
