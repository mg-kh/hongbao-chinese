import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import useProfile, {
  type TProfileRes,
} from "@/hooks/global-data-fetching/useProfile";
import { clerkErrorMessage } from "@/utils/clerkErrorMessage";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { resizeImageToSquare } from "@/utils/resizeImage";
import { useUser } from "@clerk/nextjs";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AVATAR_MIME_TYPES,
  MAX_AVATAR_BYTES,
  MAX_BIO_LENGTH,
  type UpdateMeRequest,
} from "@repo/shared";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

export const MAX_NAME_LENGTH = 64;
/** Shown in the hint and the "too large" message. */
export const MAX_AVATAR_MB = MAX_AVATAR_BYTES / (1024 * 1024);

/**
 * What happens to the avatar on save: keep it, upload a new (already
 * resized) one, or remove it.
 */
type AvatarChange =
  | { kind: "keep" }
  | { kind: "replace"; blob: Blob; previewUrl: string }
  | { kind: "remove" };

const useContainer = () => {
  const t = useTranslations("Profile.Settings.ProfileForm");
  const { user, isLoaded } = useUser();
  const { data: profile, isLoading: isProfileLoading } = useProfile();

  const schema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .trim()
          .min(1, t("name_required"))
          .max(MAX_NAME_LENGTH, t("name_too_long", { max: MAX_NAME_LENGTH })),
        bio: z
          .string()
          .trim()
          .max(MAX_BIO_LENGTH, t("bio_too_long", { max: MAX_BIO_LENGTH })),
      }),
    [t],
  );
  type FormField = z.infer<typeof schema>;

  const form = useForm<FormField>({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: { name: "", bio: "" },
  });
  const { handleSubmit, reset, formState, control } = form;
  const [watchedName, watchedBio] = useWatch({
    control,
    name: ["name", "bio"],
  });

  const [avatar, setAvatar] = useState<AvatarChange>({ kind: "keep" });
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Clerk's name is the source of truth; our API copies it.
  const currentName = user?.fullName || profile?.name || "";

  useEffect(() => {
    if (!isLoaded || !profile) return;
    reset({ name: currentName, bio: profile.bio ?? "" });
  }, [isLoaded, profile, currentName, reset]);

  // Free the preview's object URL when it is replaced or on unmount.
  useEffect(() => {
    if (avatar.kind !== "replace") return;
    return () => URL.revokeObjectURL(avatar.previewUrl);
  }, [avatar]);

  const { mutateAsync: updateMe } = useMutationQuery<
    TProfileRes,
    UpdateMeRequest
  >({
    url: "me",
    method: "PATCH",
    invalidateKeys: ["profile"],
  });

  const { mutateAsync: uploadAvatar } = useMutationQuery<TProfileRes, FormData>(
    { url: "me/avatar", method: "POST" },
  );
  const { mutateAsync: deleteAvatar } = useMutationQuery<TProfileRes>({
    url: "me/avatar",
    method: "DELETE",
  });

  const handleSelectImage = async (file: File | null) => {
    if (!file) return;
    if (!(AVATAR_MIME_TYPES as readonly string[]).includes(file.type)) {
      showErrorNoti(t("image_invalid"));
      return;
    }
    // Same limit as the API's `POST me/avatar`.
    if (file.size > MAX_AVATAR_BYTES) {
      showErrorNoti(t("image_too_large", { max: MAX_AVATAR_MB }));
      return;
    }
    setIsProcessingImage(true);
    try {
      const blob = await resizeImageToSquare(file);
      setAvatar({
        kind: "replace",
        blob,
        previewUrl: URL.createObjectURL(blob),
      });
    } catch {
      showErrorNoti(t("image_invalid"));
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleRemoveImage = () => setAvatar({ kind: "remove" });
  const handleUndoImage = () => setAvatar({ kind: "keep" });

  /** Throws away unsaved edits: back to the last loaded / saved values. */
  const handleDiscard = () => {
    reset();
    setAvatar({ kind: "keep" });
  };

  const avatarSrc =
    avatar.kind === "replace"
      ? avatar.previewUrl
      : avatar.kind === "remove"
        ? null
        : user?.hasImage
          ? user.imageUrl
          : null;

  const handleFormSubmit = handleSubmit(async ({ name, bio }) => {
    if (!user) return;
    setIsSaving(true);
    try {
      // Name lives in Clerk; Clerk keeps a single name here.
      if (name !== currentName) {
        await user.update({ firstName: name, lastName: "" });
      }
      // The picture goes through our API, which enforces the 1 MB limit
      // and sets it in Clerk.
      if (avatar.kind === "replace") {
        const body = new FormData();
        body.append("avatar", avatar.blob, "avatar.jpg");
        await uploadAvatar(body);
      } else if (avatar.kind === "remove" && user.hasImage) {
        await deleteAvatar(undefined);
      }
      // The API copies the name from Clerk, then saves the bio.
      await updateMe({ bio });
      // Pick up the new picture in Clerk's client-side user (navbar etc.).
      if (avatar.kind !== "keep") await user.reload();
      setAvatar({ kind: "keep" });
      reset({ name, bio });
      showSuccessNoti(t("saved"));
    } catch (error) {
      showErrorNoti(
        clerkErrorMessage(error) ||
          (error as { message?: string })?.message ||
          t("save_failed"),
      );
    } finally {
      setIsSaving(false);
    }
  });

  return {
    form,
    email: user?.primaryEmailAddress?.emailAddress ?? profile?.email ?? "",
    avatarSrc,
    // Live preview of the name being typed, falling back to the saved one.
    previewName: watchedName?.trim() || currentName,
    bioLength: watchedBio?.length ?? 0,
    canRemoveImage:
      avatar.kind === "replace" || (avatar.kind === "keep" && !!user?.hasImage),
    canUndoImage: avatar.kind !== "keep",
    isLoading: !isLoaded || isProfileLoading,
    isProcessingImage,
    isSaving,
    isDirty: formState.isDirty || avatar.kind !== "keep",
    handleSelectImage,
    handleRemoveImage,
    handleUndoImage,
    handleDiscard,
    handleFormSubmit,
  };
};

export default useContainer;
