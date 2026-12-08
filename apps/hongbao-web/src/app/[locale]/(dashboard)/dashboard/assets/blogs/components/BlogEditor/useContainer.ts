import { BLOG_LIST } from "@/constants/DashboardRoutes";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { useRouter } from "@/i18n/navigation";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useDisclosure } from "@mantine/hooks";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FieldErrors, useForm } from "react-hook-form";
import { TDashboardBlogRes } from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/types/blog.type";
import { slugify } from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/utils/slugify";
import {
  BlogFormField,
  BlogFormSchema,
  emptyBlogValues,
} from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/components/BlogEditor/blog-editor-schema";

// Every list that can show this post, dashboard and public.
const BLOG_QUERY_KEYS = ["blog", "public_blogs", "public_blog_detail"];

const firstErrorMessage = (errors: FieldErrors<BlogFormField>) =>
  Object.values(errors).find((e) => e?.message)?.message as string | undefined;

const useContainer = () => {
  const { blogId } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const currentBlogId = blogId?.[0];
  const isEdit = !!currentBlogId;

  // New posts derive the slug from the title until the author edits the slug
  // by hand. Existing posts never auto-change it: that would break shared links.
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [deleteOpened, { open: openDelete, close: closeDelete }] =
    useDisclosure(false);

  const form = useForm<BlogFormField>({
    mode: "onChange",
    resolver: zodResolver(BlogFormSchema),
    defaultValues: emptyBlogValues,
  });
  const { handleSubmit, reset, setValue, subscribe } = form;

  const { data: blogDetail, isLoading } = useApiQuery<
    { data: TDashboardBlogRes },
    TDashboardBlogRes
  >({
    url: `dashboard/blog/${currentBlogId}`,
    key: ["blog_detail", currentBlogId],
    enabled: isEdit,
    select: (data) => data?.data,
  });

  // The detail query is not invalidated here: it is active while the editor
  // is open, so invalidating would refetch the whole post (and reset the form)
  // before navigating away. The PATCH response is the same shape, so it is
  // written to the cache instead (see handleFormSubmit).
  const { mutate: save, isPending } = useMutationQuery<{
    data: TDashboardBlogRes;
  }>({
    url: isEdit ? `dashboard/blog/${currentBlogId}` : "dashboard/blog",
    method: isEdit ? "patch" : "post",
    invalidateKeys: BLOG_QUERY_KEYS,
  });
  const { mutate: deleteBlog, isPending: isDeletePending } = useMutationQuery({
    url: `dashboard/blog/${currentBlogId}`,
    method: "delete",
    invalidateKeys: BLOG_QUERY_KEYS,
  });

  // Subscribe instead of `useWatch` so typing the title doesn't re-render the
  // whole editor (rich-text body included) on every keystroke.
  useEffect(() => {
    if (slugTouched) return;
    return subscribe({
      name: "title",
      formState: { values: true },
      callback: ({ values }) => {
        const title = values.title ?? "";
        setValue("slug", slugify(title), {
          shouldValidate: !!title,
          shouldDirty: true,
        });
      },
    });
  }, [slugTouched, setValue, subscribe]);

  // A sub-category belongs to one category, so picking another category
  // clears it. Only user changes count (`reset` doesn't fire `change`).
  useEffect(
    () =>
      subscribe({
        name: "categoryId",
        formState: { values: true },
        exact: true,
        callback: ({ type }) => {
          if (type === "change") setValue("subCategoryId", null);
        },
      }),
    [setValue, subscribe],
  );

  useEffect(() => {
    if (isEdit && blogDetail) {
      reset({
        title: blogDetail.title,
        slug: blogDetail.slug,
        excerpt: blogDetail.excerpt,
        categoryId: blogDetail.categoryId,
        subCategoryId: blogDetail.subCategoryId ?? null,
        content: blogDetail.content ?? "",
        published: blogDetail.published,
        audioUrl: blogDetail.audioUrl ?? null,
      });
    }
  }, [blogDetail, reset, isEdit]);

  const goToList = () => router.push(BLOG_LIST);

  const handleFormSubmit = handleSubmit(
    (data) => {
      save(BlogFormSchema.parse(data), {
        onSuccess: (res) => {
          if (isEdit) {
            queryClient.setQueryData(["blog_detail", currentBlogId], res);
          }
          showSuccessNoti();
          goToList();
        },
        onError: (e: TErrorOptions) => {
          showErrorNoti(e.message);
        },
      });
    },
    (errors) => {
      showErrorNoti(
        firstErrorMessage(errors) ?? "Please fill in all required fields",
      );
    },
  );

  const handleDelete = () => {
    deleteBlog(
      {},
      {
        onSuccess: () => {
          showSuccessNoti();
          closeDelete();
          goToList();
        },
        onError: (e: TErrorOptions) => {
          showErrorNoti(e.message);
        },
      },
    );
  };

  return {
    form,
    isEdit,
    isLoading: isEdit && isLoading,
    isPending,
    isDeletePending,
    deleteOpened,
    openDelete,
    closeDelete,
    handleDelete,
    handleFormSubmit,
    markSlugTouched: () => setSlugTouched(true),
    goToList,
  };
};

export default useContainer;
