import useApiQuery from "@/hooks/fetching/useApiQuery";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useCheckIsvalidSubmitButton from "@/hooks/useCheckIsvalidSubmitButton";
import { useEditDrawer } from "@/providers/EditDrawerProvider";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { zodResolver } from "@hookform/resolvers/zod";
import { map } from "lodash";
import { useEffect } from "react";
import { htmlToPlainText } from "@/utils/questionPreview";
import { useFieldArray, useForm } from "react-hook-form";
import useCategories from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useCategories";
import { TCourseRes } from "@/app/[locale]/(dashboard)/dashboard/assets/courses/types/courses.type";
import {
  CourseFormField,
  courseFormSchema,
} from "@/app/[locale]/(dashboard)/dashboard/assets/courses/components/EditDrawer/course-form-schema";

type FormField = CourseFormField;

const useContainer = () => {
  const { close, currentId } = useEditDrawer();
  const form = useForm<FormField>({
    mode: "onChange",
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      title: "",
      description: "",
      descriptionDetail: "",
      announcement: "",
      showAnnouncement: false,
      imageUrl: null,
      categoryId: "",

      includedAssets: [
        {
          text: "",
        },
      ],
      resources: [],

      isFree: false,
      published: false,

      price: 0,
      perTime: 1,

      createdAt: new Date(),
    },
  });
  const { control, handleSubmit, reset } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "includedAssets",
  });
  const {
    fields: resourceFields,
    append: appendResource,
    remove: removeResource,
  } = useFieldArray({
    control,
    name: "resources",
  });

  const { categoryDropdownData, isLoading: categoryDropdownDataLoading } =
    useCategories();

  const { data: courseResDetail, isFetching } = useApiQuery<
    { data: TCourseRes },
    TCourseRes
  >({
    url: `dashboard/course/${currentId}`,
    enabled: !!currentId,
    select: (data) => data?.data,
  });
  const { mutate: save, isPending } = useMutationQuery({
    url: currentId ? `dashboard/course/${currentId}` : `dashboard/course`,
    method: currentId ? "patch" : "post",
    invalidateKeys: ["course"],
  });
  const { mutate: deleteItem, isPending: isDeletePending } = useMutationQuery({
    url: `dashboard/course/${currentId}`,
    method: "delete",
    invalidateKeys: ["course"],
  });

  const handleFormSubmit = handleSubmit((data) => {
    save(
      {
        ...data,
        // A cleared editor leaves empty markup like "<p></p>": save it as null.
        announcement: htmlToPlainText(data.announcement)
          ? data.announcement
          : null,
        includedAssets: data?.includedAssets?.map((a) => a.text),
        resources: data?.resources?.map((r) => ({
          title: r.title.trim(),
          fileUrl: r.fileUrl,
          fileName: r.fileName,
        })),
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
    if (currentId && courseResDetail) {
      reset({
        title: courseResDetail?.title || "",
        description: courseResDetail?.description || "",
        descriptionDetail: courseResDetail?.descriptionDetail || "",
        announcement: courseResDetail?.announcement || "",
        showAnnouncement: courseResDetail?.showAnnouncement ?? false,
        imageUrl: courseResDetail?.imageUrl ?? null,
        includedAssets: courseResDetail?.includedAssets?.length
          ? map(courseResDetail.includedAssets, (ass) => ({ text: ass || "" }))
          : [{ text: "" }],
        resources: map(courseResDetail?.resources, (r) => ({
          title: r.title || "",
          fileUrl: r.fileUrl || "",
          fileName: r.fileName ?? null,
        })),
        categoryId: courseResDetail?.categoryId || "",
        isFree: courseResDetail?.isFree || false,
        published: courseResDetail?.published || false,
        createdAt: courseResDetail?.createdAt
          ? new Date(courseResDetail?.createdAt)
          : new Date(),
        price: courseResDetail?.price || 0,
        perTime: courseResDetail?.perTime || 1,
      });
    }
  }, [courseResDetail, reset, currentId]);

  const { isValid } = useCheckIsvalidSubmitButton({ form, isPending });

  return {
    handleFormSubmit,
    handleDelete,
    form,
    fields,
    append,
    remove,
    resourceFields,
    appendResource,
    removeResource,
    categoryDropdownData,
    categoryDropdownDataLoading,
    isFetching,
    isPending,
    isDeletePending,
    isValid,
  };
};

export default useContainer;
