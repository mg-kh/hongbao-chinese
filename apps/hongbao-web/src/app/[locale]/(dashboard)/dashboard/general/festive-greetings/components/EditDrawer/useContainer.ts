import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useCheckIsvalidSubmitButton from "@/hooks/useCheckIsvalidSubmitButton";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import { DEFAULT_FESTIVE_GRADIENT } from "@/components/FestiveGreetingBanner/festiveColors";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import useFestiveGreetings from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useFestiveGreetings";
import {
  festiveGreetingFormSchema,
  TFestiveGreetingFormField,
} from "@/app/[locale]/(dashboard)/dashboard/general/festive-greetings/components/EditDrawer/schema";

// The home page reads the public greeting.
const INVALIDATE_KEYS = ["festive_greeting", "public_festive_greeting"];

const useContainer = () => {
  const { close, currentId } = useEditDrawer();
  const form = useForm<TFestiveGreetingFormField>({
    mode: "onChange",
    resolver: zodResolver(festiveGreetingFormSchema),
    defaultValues: {
      title: "",
      colorFrom: DEFAULT_FESTIVE_GRADIENT.from,
      colorTo: DEFAULT_FESTIVE_GRADIENT.to,
      greeting: "",
      pinyin: "",
      message: "",
      imageUrl: null,
      startDate: "",
      endDate: "",
      isActive: true,
    },
  });
  const { handleSubmit, reset, control } = form;

  // Live preview of the home page banner.
  const [colorFrom, colorTo, greeting, pinyin, message, imageUrl] = useWatch({
    control,
    name: ["colorFrom", "colorTo", "greeting", "pinyin", "message", "imageUrl"],
  });
  const preview = {
    colorFrom,
    colorTo,
    greeting: greeting?.trim() || "新年快乐",
    pinyin,
    message,
    imageUrl,
  };

  // The list already holds every field the form needs.
  const { data: festiveGreetings, isLoading: isFetching } =
    useFestiveGreetings();
  const detail = currentId
    ? festiveGreetings.find((g) => g.id === currentId)
    : undefined;

  const { mutate: save, isPending } = useMutationQuery({
    url: currentId
      ? `dashboard/general/festive-greeting/${currentId}`
      : "dashboard/general/festive-greeting",
    method: currentId ? "patch" : "post",
    invalidateKeys: INVALIDATE_KEYS,
  });
  const { mutate: deleteItem, isPending: isDeletePending } = useMutationQuery({
    url: `dashboard/general/festive-greeting/${currentId}`,
    method: "delete",
    invalidateKeys: INVALIDATE_KEYS,
  });

  const handleFormSubmit = handleSubmit((data) => {
    save(
      {
        ...data,
        pinyin: data.pinyin || null,
        message: data.message || null,
      },
      {
        onSuccess: () => {
          showSuccessNoti();
          close();
        },
        onError: (e: TErrorOptions) => showErrorNoti(e.message),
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
        title: detail.title,
        colorFrom: detail.colorFrom,
        colorTo: detail.colorTo,
        greeting: detail.greeting,
        pinyin: detail.pinyin ?? "",
        message: detail.message ?? "",
        imageUrl: detail.imageUrl,
        startDate: detail.startDate,
        endDate: detail.endDate,
        isActive: detail.isActive,
      });
    }
  }, [detail, reset, currentId]);

  const { isValid } = useCheckIsvalidSubmitButton({ form, isPending });

  return {
    form,
    preview,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
  };
};

export default useContainer;
