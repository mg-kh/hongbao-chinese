import useMediaStorage, {
  UploadedMedia,
} from "@/components/Inputs/CustomRichTextEditor/services/mediaStorage";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti } from "@/utils/notifications-helper";
import { useState } from "react";
import { UseFormReturn, useWatch } from "react-hook-form";
import { TFestiveGreetingFormField } from "@/app/[locale]/(dashboard)/dashboard/general/festive-greetings/components/EditDrawer/schema";

interface Props {
  form: UseFormReturn<TFestiveGreetingFormField>;
}

const useContainer = ({ form }: Props) => {
  const { control, setValue } = form;
  const { uploadMedia, deleteMedia } = useMediaStorage();
  const imageUrl = useWatch({ control, name: "imageUrl" });
  // Set only for a file uploaded in this session (not yet saved).
  const [uploaded, setUploaded] = useState<UploadedMedia | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const setUrl = (url: string | null) =>
    setValue("imageUrl", url, { shouldDirty: true, shouldValidate: true });

  const handleDrop = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const media = await uploadMedia(file, "dashboard/upload-image");
      setUploaded(media);
      setUrl(media.url);
    } catch (e) {
      showErrorNoti((e as TErrorOptions)?.message);
    } finally {
      setIsUploading(false);
    }
  };

  // A file uploaded in this session is deleted from R2 right away. The saved
  // one is only unlinked; the API deletes it from R2 when the account is saved.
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
    setUrl(null);
  };

  return { imageUrl, isUploading, isDeleting, handleDrop, handleRemove };
};

export default useContainer;
