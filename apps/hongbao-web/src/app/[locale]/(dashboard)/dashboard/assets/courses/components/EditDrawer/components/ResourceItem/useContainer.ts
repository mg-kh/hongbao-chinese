import useMediaStorage, {
  UploadedMedia,
} from "@/components/Inputs/CustomRichTextEditor/services/mediaStorage";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti } from "@/utils/notifications-helper";
import { useState } from "react";
import { UseFormReturn, useWatch } from "react-hook-form";
import { CourseFormField } from "@/app/[locale]/(dashboard)/dashboard/assets/courses/components/EditDrawer/course-form-schema";

type TUploadedResource = UploadedMedia & { size: number };

interface Props {
  form: UseFormReturn<CourseFormField>;
  index: number;
  onRemove: (index: number) => void;
}

const useContainer = ({ form, index, onRemove }: Props) => {
  const { control, setValue } = form;
  const { uploadMedia, deleteMedia } = useMediaStorage();
  const fileUrl = useWatch({ control, name: `resources.${index}.fileUrl` });
  const fileName = useWatch({ control, name: `resources.${index}.fileName` });
  // Set only for a file uploaded in this session (not yet saved on the course).
  const [uploaded, setUploaded] = useState<TUploadedResource | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const setFile = (url: string, name: string | null) => {
    const opts = { shouldDirty: true, shouldValidate: true };
    setValue(`resources.${index}.fileUrl`, url, opts);
    setValue(`resources.${index}.fileName`, name, opts);
    // Prefill an empty title from the file name (without extension).
    if (name && !form.getValues(`resources.${index}.title`)?.trim()) {
      setValue(`resources.${index}.title`, name.replace(/\.[^.]+$/, ""), opts);
    }
  };

  const handleDrop = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const media = await uploadMedia(file, "dashboard/upload-resource");
      setUploaded({ ...media, size: file.size });
      setFile(media.url, file.name);
    } catch (e) {
      showErrorNoti((e as TErrorOptions)?.message);
    } finally {
      setIsUploading(false);
    }
  };

  // A file uploaded in this session is deleted from R2 right away. A saved
  // one is only unlinked; the API deletes it from R2 when the course is saved.
  const discardSessionUpload = async () => {
    if (!uploaded || uploaded.url !== fileUrl) return true;
    setIsDeleting(true);
    try {
      await deleteMedia(uploaded.id);
      setUploaded(null);
      return true;
    } catch (e) {
      showErrorNoti((e as TErrorOptions)?.message);
      return false;
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRemoveFile = async () => {
    if (!(await discardSessionUpload())) return;
    setValue(`resources.${index}.fileUrl`, "", {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue(`resources.${index}.fileName`, null, { shouldDirty: true });
  };

  const handleRemoveRow = async () => {
    if (!(await discardSessionUpload())) return;
    onRemove(index);
  };

  return {
    fileUrl,
    fileName,
    uploadedSize: uploaded?.url === fileUrl ? uploaded.size : null,
    isUploading,
    isDeleting,
    handleDrop,
    handleRemoveFile,
    handleRemoveRow,
  };
};

export default useContainer;
