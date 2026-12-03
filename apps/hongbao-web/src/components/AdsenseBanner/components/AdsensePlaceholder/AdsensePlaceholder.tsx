import React from "react";
import { Card, Stack, Text } from "@mantine/core";
import { MegaphoneSimpleIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";

const AdsensePlaceholder: React.FC = () => {
  const t = useTranslations("Shared.AdsenseBanner");
  return (
    <Card withBorder radius="md" padding="lg" bg="var(--mantine-color-gray-0)">
      <Stack align="center" gap={4}>
        <MegaphoneSimpleIcon size={28} color="var(--mantine-color-dimmed)" />
        <Text fw={600} size="sm">
          {t("title")}
        </Text>
        <Text size="xs" c="dimmed">
          {t("placeholder")}
        </Text>
      </Stack>
    </Card>
  );
};

export default AdsensePlaceholder;
