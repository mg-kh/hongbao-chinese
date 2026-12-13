"use client";

import AppearanceSelector from "@/components/AppearanceSelector/AppearanceSelector";
import LanguageSelector from "@/components/LanguageSelector/LanguageSelector";
import ChangePasswordCard from "@/app/[locale]/(protected)/(profile)/profile/[userId]/settings/components/ChangePasswordCard/ChangePasswordCard";
import EditProfileCard from "@/app/[locale]/(protected)/(profile)/profile/[userId]/settings/components/EditProfileCard/EditProfileCard";
import SettingsGroup from "@/app/[locale]/(protected)/(profile)/profile/[userId]/settings/components/SettingsGroup/SettingsGroup";
import SettingsSection from "@/app/[locale]/(protected)/(profile)/profile/[userId]/settings/components/SettingsSection/SettingsSection";
import { Divider, Text } from "@mantine/core";
import { SlidersHorizontalIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";

/** Profile settings: account (profile, password) and preferences. */
const SettingsPage = () => {
  const t = useTranslations("Profile.Settings");

  return (
    <div className="flex flex-col gap-7 w-full">
      <header className="flex flex-col gap-1 px-1">
        <Text
          component="h1"
          fw={800}
          c="hongbao-red"
          className="text-2xl! leading-tight!"
        >
          {t("title")}
        </Text>
        <Text size="sm" c="dimmed">
          {t("subtitle")}
        </Text>
      </header>

      <SettingsGroup label={t("group_account")}>
        <EditProfileCard />
        <ChangePasswordCard />
      </SettingsGroup>

      <SettingsGroup label={t("group_preferences")}>
        <SettingsSection
          id="preferences"
          icon={<SlidersHorizontalIcon size={20} weight="fill" />}
          title={t("preferences_title")}
          description={t("preferences_description")}
        >
          <div className="flex flex-col gap-5">
            <AppearanceSelector />
            <Divider color="gray.1" />
            <LanguageSelector />
          </div>
        </SettingsSection>
      </SettingsGroup>
    </div>
  );
};

export default SettingsPage;
