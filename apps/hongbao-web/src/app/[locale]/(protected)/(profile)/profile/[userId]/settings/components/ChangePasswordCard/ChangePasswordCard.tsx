"use client";

import useContainer from "@/app/[locale]/(protected)/(profile)/profile/[userId]/settings/components/ChangePasswordCard/useContainer";
import PasswordStrength from "@/app/[locale]/(protected)/(profile)/profile/[userId]/settings/components/PasswordStrength/PasswordStrength";
import SettingsSection from "@/app/[locale]/(protected)/(profile)/profile/[userId]/settings/components/SettingsSection/SettingsSection";
import { Button, Checkbox, PasswordInput, Skeleton, Text } from "@mantine/core";
import { LockKeyIcon, ShieldCheckIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

/**
 * Change password. Accounts without one (e.g. Google sign-in) see where
 * their sign-in is managed instead.
 */
const ChangePasswordCard: React.FC = () => {
  const t = useTranslations("Profile.Settings.PasswordForm");
  const {
    form,
    hasPassword,
    providers,
    checks,
    strength,
    isLoading,
    isSaving,
    handleFormSubmit,
  } = useContainer();
  const {
    register,
    formState: { errors },
  } = form;

  if (isLoading) {
    return (
      <SettingsSection
        id="password"
        icon={<LockKeyIcon size={20} weight="fill" />}
        title={t("title")}
      >
        <Skeleton height={120} radius="md" />
      </SettingsSection>
    );
  }

  if (!hasPassword) {
    return (
      <SettingsSection
        id="password"
        icon={<LockKeyIcon size={20} weight="fill" />}
        title={t("title")}
      >
        <div className="flex items-start gap-3 rounded-xl border border-gray-100 bg-gray-50/60 p-4">
          <ShieldCheckIcon
            size={20}
            weight="fill"
            className="shrink-0 mt-0.5 text-green-600 dark:text-night-green"
          />
          <Text size="sm" c="gray.7">
            {providers.length
              ? t("no_password_provider", { providers: providers.join(", ") })
              : t("no_password")}
          </Text>
        </div>
      </SettingsSection>
    );
  }

  return (
    <form onSubmit={handleFormSubmit} noValidate>
      <SettingsSection
        id="password"
        icon={<LockKeyIcon size={20} weight="fill" />}
        title={t("title")}
        description={t("description")}
        footer={
          <>
            <Checkbox
              label={t("sign_out_others")}
              disabled={isSaving}
              className="flex-1!"
              {...register("signOutOfOtherSessions")}
            />
            <Button
              type="submit"
              radius="xl"
              loading={isSaving}
              className="w-full! sm:w-auto!"
            >
              {t("save")}
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-4">
          <PasswordInput
            label={t("current")}
            autoComplete="current-password"
            withAsterisk
            radius="md"
            error={errors.currentPassword?.message}
            disabled={isSaving}
            className="lg:col-span-2 lg:max-w-[calc(50%-12px)]"
            {...register("currentPassword")}
          />
          <PasswordInput
            label={t("new")}
            autoComplete="new-password"
            withAsterisk
            radius="md"
            error={errors.newPassword?.message}
            disabled={isSaving}
            {...register("newPassword")}
          />
          <PasswordInput
            label={t("confirm")}
            autoComplete="new-password"
            withAsterisk
            radius="md"
            error={errors.confirmPassword?.message}
            disabled={isSaving}
            {...register("confirmPassword")}
          />
          <div className="lg:col-span-2">
            <PasswordStrength strength={strength} checks={checks} />
          </div>
        </div>
      </SettingsSection>
    </form>
  );
};

export default ChangePasswordCard;
