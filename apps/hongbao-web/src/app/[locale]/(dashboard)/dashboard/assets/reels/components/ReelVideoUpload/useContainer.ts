import useMediaStorage, {
  UploadedMedia,
} from "@/components/Inputs/CustomRichTextEditor/services/mediaStorage";
import { apiErrorMessage } from "@/utils/apiErrorMessage";
import { showErrorNoti } from "@/utils/notifications-helper";
import { isYouTubeUrl } from "@/utils/youtube";
import { useState } from "react";
import { Control, FieldValues, Path, useController } from "react-hook-form";

interface Props<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  onDuration?: (seconds: number) => void;
}

/** Reads a local video file's length in whole seconds, or null. */
const readDuration = (file: File) =>
  new Promise<number | null>((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    const done = (value: number | null) => {
      URL.revokeObjectURL(url);
      resolve(value);
    };
    video.onloadedmetadata = () =>
      done(Number.isFinite(video.duration) ? Math.round(video.duration) : null);
    video.onerror = () => done(null);
    video.src = url;
  });

const useContainer = <T extends FieldValues>({
  control,
  name,
  onDuration,
}: Props<T>) => {
  const { field, fieldState } = useController({ control, name });
  const videoUrl = (field.value as string | null | undefined) || null;
  const { uploadMedia, deleteMedia } = useMediaStorage();
  // Set only for a file uploaded in this session (not yet saved).
  const [uploaded, setUploaded] = useState<
    (UploadedMedia & { name: string; size: number }) | null
  >(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDrop = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const [media, seconds] = await Promise.all([
        uploadMedia(file, "dashboard/upload-video"),
        readDuration(file),
      ]);
      setUploaded({ ...media, name: file.name, size: file.size });
      field.onChange(media.url);
      if (seconds) onDuration?.(seconds);
    } catch (e) {
      showErrorNoti(apiErrorMessage(e));
    } finally {
      setIsUploading(false);
    }
  };

  // A file uploaded in this session is deleted from R2 right away. The saved
  // one is only unlinked; the API deletes it when the episode is saved.
  const handleRemove = async () => {
    if (uploaded && uploaded.url === videoUrl) {
      setIsDeleting(true);
      try {
        await deleteMedia(uploaded.id);
      } catch (e) {
        showErrorNoti(apiErrorMessage(e));
        return;
      } finally {
        setIsDeleting(false);
      }
      setUploaded(null);
    }
    field.onChange("");
  };

  // A pasted link (file or YouTube) has no file to read, so the length
  // comes from the preview player once it knows it.
  const handleDurationChange = (seconds: number) => {
    if (!uploaded && Number.isFinite(seconds) && seconds > 0) {
      onDuration?.(Math.round(seconds));
    }
  };

  return {
    videoUrl,
    uploaded,
    error: fieldState.error?.message,
    isUploading,
    isDeleting,
    handleDrop,
    handleRemove,
    handleLinkChange: (url: string) => field.onChange(url.trim()),
    handleDurationChange,
    isYouTube: isYouTubeUrl(videoUrl),
  };
};

export default useContainer;
