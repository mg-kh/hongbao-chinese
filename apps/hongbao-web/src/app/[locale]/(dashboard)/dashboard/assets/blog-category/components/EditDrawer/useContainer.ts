import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useCheckIsvalidSubmitButton from "@/hooks/useCheckIsvalidSubmitButton";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import useBlogCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useBlogCategories";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  description: z.string().trim().max(500).optional(),
});
type FormField = z.infer<typeof schema>;

// Renaming a category changes how every post using it is displayed;
// deleting one also removes its sub-categories.
const INVALIDATE_KEYS = [
  "blog_category",
  "blog_sub_category",
  "blog",
  "public_blogs",
  "public_blog_detail",
];

const useContainer = () => {
  const { close, currentId } = useEditDrawer();
  const form = useForm<FormField>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "" },
  });
  const { handleSubmit, reset } = form;

  // The list already holds every field the form needs, so the drawer reads
  // from it instead of fetching the category again.
  const { data: blogCategories, isLoading: isFetching } = useBlogCategories();
  const detail = currentId
    ? blogCategories.find((c) => c.id === currentId)
    : undefined;

  const { mutate: save, isPending } = useMutationQuery({
    url: currentId
      ? `dashboard/blog-category/${currentId}`
      : "dashboard/blog-category",
    method: currentId ? "patch" : "post",
    invalidateKeys: INVALIDATE_KEYS,
  });
  const { mutate: deleteItem, isPending: isDeletePending } = useMutationQuery({
    url: `dashboard/blog-category/${currentId}`,
    method: "delete",
    invalidateKeys: INVALIDATE_KEYS,
  });

  const handleFormSubmit = handleSubmit((data) => {
    save(
      { name: data.name, description: data.description || null },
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
        onError: (e: TErrorOptions) => {
          // e.g. "This category is used by 3 blog post(s)..."
          showErrorNoti(e.message);
          cb();
        },
      },
    );
  };

  useEffect(() => {
    if (currentId && detail) {
      reset({ name: detail.name, description: detail.description ?? "" });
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
