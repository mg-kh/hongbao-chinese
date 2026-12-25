import { REEL_DETAIL, REEL_LIST } from "@/constants/DashboardRoutes";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useCheckIsvalidSubmitButton from "@/hooks/useCheckIsvalidSubmitButton";
import { useRouter } from "@/i18n/navigation";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { apiErrorMessage } from "@/utils/apiErrorMessage";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import useReelCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useReelCategories";
import useReelDetail, {
  REEL_INVALIDATE_KEYS,
} from "@/app/[locale]/(dashboard)/dashboard/assets/reels/hooks/useReelDetail";
import { TDashboardReelDetail } from "@/app/[locale]/(dashboard)/dashboard/assets/reels/types/reel.type";

const schema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().trim().max(2000).optional(),
  categoryId: z.string().min(1, "Category is required"),
  coverImage: z.string().nullable(),
  published: z.boolean(),
});
type FormField = z.infer<typeof schema>;

const useContainer = () => {
  const router = useRouter();
  const { close, currentId } = useEditDrawer();
  const reelId = currentId ? String(currentId) : undefined;
  const form = useForm<FormField>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: "",
      coverImage: null,
      published: false,
    },
  });
  const { handleSubmit, reset } = form;

  const { reelCategoryDropdownData, isLoading: isCategoriesLoading } =
    useReelCategories();
  const { data: detail, isLoading: isFetching } = useReelDetail(reelId);

  const { mutate: save, isPending } = useMutationQuery<{
    data: TDashboardReelDetail;
  }>({
    url: reelId ? `dashboard/reel/${reelId}` : "dashboard/reel",
    method: reelId ? "patch" : "post",
    invalidateKeys: REEL_INVALIDATE_KEYS,
  });
  // Refreshes lists only: re-fetching the deleted reel itself would 404.
  const { mutate: deleteItem, isPending: isDeletePending } = useMutationQuery({
    url: `dashboard/reel/${reelId}`,
    method: "delete",
    invalidateKeys: [["reel", "list"], "reel_category", "public_reels"],
  });

  const handleFormSubmit = handleSubmit((data) => {
    save(
      { ...data, description: data.description || null },
      {
        onSuccess: (res) => {
          showSuccessNoti();
          close();
          // A new reel has no episodes yet: go straight to adding them.
          if (!reelId && res?.data?.id) router.push(REEL_DETAIL(res.data.id));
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
          router.push(REEL_LIST);
        },
        onError: (e: unknown) => {
          showErrorNoti(apiErrorMessage(e));
          cb();
        },
      },
    );
  };

  useEffect(() => {
    if (reelId && detail) {
      reset({
        title: detail.title,
        description: detail.description ?? "",
        categoryId: detail.categoryId,
        coverImage: detail.coverImage,
        published: detail.published,
      });
    }
  }, [detail, reset, reelId]);

  const { isValid } = useCheckIsvalidSubmitButton({ form, isPending });

  return {
    form,
    isEdit: !!reelId,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
    handleFormSubmit,
    handleDelete,
    reelCategoryDropdownData,
    isCategoriesLoading,
  };
};

export default useContainer;
