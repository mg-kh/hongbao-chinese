import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useCheckIsvalidSubmitButton from "@/hooks/useCheckIsvalidSubmitButton";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import useHowItWorksVideos from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useHowItWorksVideos";

const schema = z.object({
  title: z.string().trim().min(1, "Title is required").max(150),
  url: z
    .string()
    .trim()
    .max(2048)
    .regex(/^https?:\/\/\S+$/i, "Enter a valid link starting with https://"),
  description: z.string().trim().max(500).optional(),
  isActive: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  showOnHomePage: z.boolean(),
});
type FormField = z.infer<typeof schema>;

const INVALIDATE_KEYS = [
  "how_it_works_video",
  "public_how_it_works_videos",
  "public_home_how_it_works_videos",
];

const useContainer = () => {
  const { close, currentId } = useEditDrawer();
  const form = useForm<FormField>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      url: "",
      description: "",
      isActive: true,
      sortOrder: 0,
      showOnHomePage: false,
    },
  });
  const { handleSubmit, reset } = form;

  const { data: howItWorksVideos, isLoading: isFetching } =
    useHowItWorksVideos();
  const detail = currentId
    ? howItWorksVideos.find((r) => r.id === currentId)
    : undefined;

  const { mutate: save, isPending } = useMutationQuery({
    url: currentId
      ? `dashboard/general/how-it-works-video/${currentId}`
      : "dashboard/general/how-it-works-video",
    method: currentId ? "patch" : "post",
    invalidateKeys: INVALIDATE_KEYS,
  });
  const { mutate: deleteItem, isPending: isDeletePending } = useMutationQuery({
    url: `dashboard/general/how-it-works-video/${currentId}`,
    method: "delete",
    invalidateKeys: INVALIDATE_KEYS,
  });

  const handleFormSubmit = handleSubmit((data) => {
    save(
      { ...data, description: data.description || null },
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
        url: detail.url,
        description: detail.description ?? "",
        isActive: detail.isActive,
        sortOrder: detail.sortOrder,
        showOnHomePage: detail.showOnHomePage,
      });
    }
  }, [detail, reset, currentId]);

  const { isValid } = useCheckIsvalidSubmitButton({ form, isPending });

  return {
    form,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
  };
};

export default useContainer;
