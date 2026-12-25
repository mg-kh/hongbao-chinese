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
import useBlogSubCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useBlogSubCategories";

const schema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  name: z.string().trim().min(1, "Name is required").max(100),
  description: z.string().trim().max(500).optional(),
});
type FormField = z.infer<typeof schema>;

// Sub-category counts show on the category page, and renaming or moving a
// sub-category changes how its posts are displayed.
const INVALIDATE_KEYS = [
  "blog_sub_category",
  "blog_category",
  "blog",
  "public_blogs",
  "public_blog_detail",
];

const useContainer = () => {
  const { close, currentId } = useEditDrawer();
  const form = useForm<FormField>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: { categoryId: "", name: "", description: "" },
  });
  const { handleSubmit, reset } = form;

  const { blogCategoryDropdownData, isLoading: isCategoriesLoading } =
    useBlogCategories();
  // The list already holds every field the form needs.
  const { data: blogSubCategories, isLoading: isFetching } =
    useBlogSubCategories();
  const detail = currentId
    ? blogSubCategories.find((s) => s.id === currentId)
    : undefined;

  const { mutate: save, isPending } = useMutationQuery({
    url: currentId
      ? `dashboard/blog-sub-category/${currentId}`
      : "dashboard/blog-sub-category",
    method: currentId ? "patch" : "post",
    invalidateKeys: INVALIDATE_KEYS,
  });
  const { mutate: deleteItem, isPending: isDeletePending } = useMutationQuery({
    url: `dashboard/blog-sub-category/${currentId}`,
    method: "delete",
    invalidateKeys: INVALIDATE_KEYS,
  });

  const handleFormSubmit = handleSubmit((data) => {
    save(
      {
        categoryId: data.categoryId,
        name: data.name,
        description: data.description || null,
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
        categoryId: detail.categoryId,
        name: detail.name,
        description: detail.description ?? "",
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
    blogCategoryDropdownData,
    isCategoriesLoading,
  };
};

export default useContainer;
