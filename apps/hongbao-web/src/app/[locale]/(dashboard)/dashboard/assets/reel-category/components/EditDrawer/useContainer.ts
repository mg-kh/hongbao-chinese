import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useCheckIsvalidSubmitButton from "@/hooks/useCheckIsvalidSubmitButton";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { apiErrorMessage } from "@/utils/apiErrorMessage";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import useReelCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useReelCategories";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  description: z.string().trim().max(500).optional(),
  sortOrder: z.number().int().min(0).max(9999),
});
type FormField = z.infer<typeof schema>;

// Category names show on every reel row and on the public reels page.
const INVALIDATE_KEYS = ["reel_category", "reel", "public_reels"];

const useContainer = () => {
  const { close, currentId } = useEditDrawer();
  const form = useForm<FormField>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "", sortOrder: 0 },
  });
  const { handleSubmit, reset } = form;

  // The list already holds every field the form needs.
  const { data: reelCategories, isLoading: isFetching } = useReelCategories();
  const detail = currentId
    ? reelCategories.find((c) => c.id === currentId)
    : undefined;

  const { mutate: save, isPending } = useMutationQuery({
    url: currentId
      ? `dashboard/reel-category/${currentId}`
      : "dashboard/reel-category",
    method: currentId ? "patch" : "post",
    invalidateKeys: INVALIDATE_KEYS,
  });
  const { mutate: deleteItem, isPending: isDeletePending } = useMutationQuery({
    url: `dashboard/reel-category/${currentId}`,
    method: "delete",
    invalidateKeys: INVALIDATE_KEYS,
  });

  const handleFormSubmit = handleSubmit((data) => {
    save(
      {
        name: data.name,
        description: data.description || null,
        sortOrder: data.sortOrder,
      },
      {
        onSuccess: () => {
          showSuccessNoti();
          close();
        },
        onError: (e: unknown) => showErrorNoti(apiErrorMessage(e)),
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
        onError: (e: unknown) => {
          // e.g. "This category is used by 3 reel(s)..."
          showErrorNoti(apiErrorMessage(e));
          cb();
        },
      },
    );
  };

  useEffect(() => {
    if (currentId && detail) {
      reset({
        name: detail.name,
        description: detail.description ?? "",
        sortOrder: detail.sortOrder,
      });
    }
  }, [detail, reset, currentId]);

  const { isValid } = useCheckIsvalidSubmitButton({ form, isPending });

  return {
    form,
    // A category in use can't be deleted (the API refuses), so the drawer
    // explains that instead of offering Delete.
    reelCount: detail?._count?.reels ?? 0,
    categoryId: currentId ? String(currentId) : undefined,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
  };
};

export default useContainer;
