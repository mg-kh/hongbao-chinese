"use client";

import AvatarPicker from "@/app/[locale]/(protected)/(profile)/profile/[userId]/settings/components/AvatarPicker/AvatarPicker";
import useContainer, {
  MAX_AVATAR_MB,
  MAX_NAME_LENGTH,
} from "@/app/[locale]/(protected)/(profile)/profile/[userId]/settings/components/EditProfileCard/useContainer";
import SettingsSection from "@/app/[locale]/(protected)/(profile)/profile/[userId]/settings/components/SettingsSection/SettingsSection";
import { Button, Skeleton, Text, TextInput, Textarea } from "@mantine/core";
import {
  EnvelopeSimpleIcon,
  GraduationCapIcon,
  LockSimpleIcon,
  UserCircleIcon,
} from "@phosphor-icons/react";
import { MAX_BIO_LENGTH } from "@repo/shared";
import { useTranslations } from "next-intl";
import React from "react";

/** Name, bio and profile picture. */
const EditProfileCard: React.FC = () => {
  const t = useTranslations("Profile.Settings.ProfileForm");
  const {
    form,
    email,
    avatarSrc,
    previewName,
    bioLength,
    canRemoveImage,
    canUndoImage,
    isLoading,
    isProcessingImage,
    isSaving,
    isDirty,
    handleSelectImage,
    handleRemoveImage,
    handleUndoImage,
    handleDiscard,
    handleFormSubmit,
  } = useContainer();
  const {
    register,
    formState: { errors, isValid },
  } = form;
  const bioNearLimit = bioLength > MAX_BIO_LENGTH * 0.9;

  return (
    <form onSubmit={handleFormSubmit} noValidate>
      <SettingsSection
        id="profile"
        icon={<UserCircleIcon size={20} weight="fill" />}
        title={t("title")}
        hideHeader
        cover={
          // Same banner as the profile header, so the two read as one identity.
          <div
            aria-hidden
            className="relative h-24 sm:h-28 overflow-hidden bg-gradient-to-br from-hongbao-red-100 via-hongbao-cream-50 to-hongbao-gold-100"
          >
            <div className="absolute inset-0 opacity-50 bg-[radial-gradient(circle,var(--color-hongbao-red-200)_1px,transparent_1px)] bg-size-[14px_14px] [mask-image:linear-gradient(to_left,black,transparent)]" />
            <GraduationCapIcon
              weight="fill"
              className="absolute -right-4 -bottom-8 w-32 h-32 text-hongbao-red-200/70 -rotate-12"
            />
          </div>
        }
        footer={
          isLoading ? undefined : (
            <>
              <Text
                size="sm"
                c={isDirty ? "hongbao-red.7" : "dimmed"}
                aria-live="polite"
                className="flex-1! flex! items-center! gap-2!"
              >
                {isDirty && (
                  <span
                    aria-hidden
                    className="inline-block w-2 h-2 rounded-full bg-hongbao-red-500"
                  />
                )}
                {isDirty ? t("unsaved_changes") : t("all_saved")}
              </Text>
              <div className="flex gap-2">
                <Button
                  type="button"
                  radius="xl"
                  variant="default"
                  disabled={!isDirty || isSaving}
                  onClick={handleDiscard}
                  className="flex-1! sm:flex-none!"
                >
                  {t("discard")}
                </Button>
                <Button
                  type="submit"
                  radius="xl"
                  loading={isSaving}
                  disabled={!isDirty || !isValid || isProcessingImage}
                  className="flex-1! sm:flex-none!"
                >
                  {t("save")}
                </Button>
              </div>
            </>
          )
        }
      >
        {isLoading ? (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5 -mt-16 sm:-mt-[72px]">
              <Skeleton height={104} width={104} radius={28} />
              <div className="flex flex-col gap-2 pt-1 sm:pt-[60px]">
                <Skeleton height={26} width={220} radius="xl" />
                <Skeleton height={12} width={260} radius="md" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Skeleton height={58} radius="md" />
              <Skeleton height={58} radius="md" />
            </div>
            <Skeleton height={110} radius="md" />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <AvatarPicker
              src={avatarSrc}
              name={previewName}
              isProcessing={isProcessingImage}
              disabled={isSaving}
              canRemove={canRemoveImage}
              canUndo={canUndoImage}
              maxMb={MAX_AVATAR_MB}
              onSelect={handleSelectImage}
              onRemove={handleRemoveImage}
              onUndo={handleUndoImage}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TextInput
                label={t("name")}
                placeholder={t("name_placeholder")}
                maxLength={MAX_NAME_LENGTH}
                autoComplete="name"
                withAsterisk
                radius="md"
                leftSection={<UserCircleIcon size={16} />}
                error={errors.name?.message}
                disabled={isSaving}
                {...register("name")}
              />
              <TextInput
                label={t("email")}
                value={email}
                description={t("email_hint")}
                inputWrapperOrder={["label", "input", "description"]}
                radius="md"
                leftSection={<EnvelopeSimpleIcon size={16} />}
                rightSection={
                  <LockSimpleIcon
                    size={14}
                    aria-label={t("email_locked")}
                    className="text-gray-400"
                  />
                }
                readOnly
                disabled
              />
            </div>

            <Textarea
              label={t("bio")}
              placeholder={t("bio_placeholder")}
              autosize
              minRows={3}
              maxRows={6}
              radius="md"
              maxLength={MAX_BIO_LENGTH}
              error={errors.bio?.message}
              disabled={isSaving}
              description={
                <span className="flex justify-between gap-3">
                  <span>{t("bio_hint")}</span>
                  <span
                    className={`shrink-0 tabular-nums ${bioNearLimit ? "text-hongbao-red-600 dark:text-night-red" : ""}`}
                  >
                    {bioLength}/{MAX_BIO_LENGTH}
                  </span>
                </span>
              }
              inputWrapperOrder={["label", "input", "description", "error"]}
              {...register("bio")}
            />
          </div>
        )}
      </SettingsSection>
    </form>
  );
};

export default EditProfileCard;
