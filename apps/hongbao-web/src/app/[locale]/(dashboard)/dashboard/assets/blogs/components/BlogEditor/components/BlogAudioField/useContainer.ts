import useMediaStorage, {
  UploadedMedia,
} from "@/components/Inputs/CustomRichTextEditor/services/mediaStorage";
import { TErrorOptions } from "@/types/general.type";
import { showErrorNoti } from "@/utils/notifications-helper";
import { useState } from "react";
import { UseFormReturn, useWatch } from "react-hook-form";
import { BlogFormField } from "@/app/[locale]/(dashboard)/dashboard/assets/blogs/components/BlogEditor/blog-editor-schema";

type TUploadedAudio = UploadedMedia & { name: string; size: number };

interface Props {
  form: UseFormReturn<BlogFormField>;
}

const useContainer = ({ form }: Props) => {
  const { control, setValue } = form;
  const { uploadMedia, deleteMedia } = useMediaStorage();
  const audioUrl = useWatch({ control, name: "audioUrl" });
  // Set only for a file uploaded in this session (not yet saved on the post).
  const [uploadedFile, setUploadedFile] = useState<TUploadedAudio | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const setAudioUrl = (url: string | null) =>
    setValue("audioUrl", url, { shouldDirty: true, shouldValidate: true });

  const handleDrop = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const { id, url } = await uploadMedia(file, "dashboard/upload-audio");
      setUploadedFile({ id, url, name: file.name, size: file.size });
      setAudioUrl(url);
    } catch (e) {
      showErrorNoti((e as TErrorOptions)?.message);
    } finally {
      setIsUploading(false);
    }
  };

  // A file uploaded in this session is deleted from R2 right away. The file
  // already saved on the post is only unlinked here; the API deletes it from
  // R2 when the post is saved, so cancelling the edit keeps it intact.
  const handleRemove = async () => {
    if (uploadedFile && uploadedFile.url === audioUrl) {
      setIsDeleting(true);
      try {
        await deleteMedia(uploadedFile.id);
      } catch (e) {
        showErrorNoti((e as TErrorOptions)?.message);
        return;
      } finally {
        setIsDeleting(false);
      }
      setUploadedFile(null);
    }
    setAudioUrl(null);
  };

  return {
    audioUrl,
    uploadedFile,
    isUploading,
    isDeleting,
    handleDrop,
    handleRemove,
  };
};

export default useContainer;
