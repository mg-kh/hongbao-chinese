import useMediaStorage, {
  UploadedMedia,
} from "@/components/Inputs/CustomRichTextEditor/services/mediaStorage";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti } from "@/utils/notifications-helper";
import { useState } from "react";
import { Control, FieldValues, Path, useController } from "react-hook-form";

interface Props<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
}

const useContainer = <T extends FieldValues>({ control, name }: Props<T>) => {
  const { field } = useController({ control, name });
  const imageUrl = (field.value as string | null | undefined) ?? null;
  const { uploadMedia, deleteMedia } = useMediaStorage();
  // Set only for a file uploaded in this session (not yet saved).
  const [uploaded, setUploaded] = useState<UploadedMedia | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDrop = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const media = await uploadMedia(file, "dashboard/upload-image");
      setUploaded(media);
      field.onChange(media.url);
    } catch (e) {
      showErrorNoti((e as TErrorOptions)?.message);
    } finally {
      setIsUploading(false);
    }
  };

  // A file uploaded in this session is deleted from R2 right away. The saved
  // one is only unlinked; the API deletes it from R2 when the record is saved.
  const handleRemove = async () => {
    if (uploaded && uploaded.url === imageUrl) {
      setIsDeleting(true);
      try {
        await deleteMedia(uploaded.id);
      } catch (e) {
        showErrorNoti((e as TErrorOptions)?.message);
        return;
      } finally {
        setIsDeleting(false);
      }
      setUploaded(null);
    }
    field.onChange(null);
  };

  return { imageUrl, isUploading, isDeleting, handleDrop, handleRemove };
};

export default useContainer;
