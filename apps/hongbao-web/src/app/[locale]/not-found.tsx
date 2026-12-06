"use client";

import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import { Link } from "@/i18n/navigation";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Button, Center, Group, Stack, Text, Title } from "@mantine/core";
import { BooksIcon, HouseIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";

/**
 * Localized 404. Rendered whenever `notFound()` is called inside the
 * [locale] segment - including by the `[...rest]` catch-all, which sends
 * every unknown path (e.g. /en/does-not-exist) here.
 */
const NotFound = () => {
  const t = useTranslations("NotFound");
  return (
    <ClientLayout>
      {/* React 19 hoists this into <head>; not-found files can't export metadata */}
      <title>{`${t("meta_title")} | Hong Bao`}</title>
      <Center mih="60vh" py="xl">
        <Stack align="center" gap="md" maw={480} ta="center">
          <Text
            fw={800}
            className="text-[96px]! leading-none! tracking-tight! bg-linear-to-r from-red-500 to-rose-900 bg-clip-text text-transparent!"
          >
            {t("code")}
          </Text>
          <Title order={1} size="h2">
            {t("title")}
          </Title>
          <Text c="dimmed">{t("description")}</Text>
          <Group justify="center" mt="sm">
            <RubyButtonComponent
              component={Link}
              href="/"
              leftSection={<HouseIcon />}
            >
              {t("go_home")}
            </RubyButtonComponent>
            <Button
              component={Link}
              href="/shop"
              variant="default"
              leftSection={<BooksIcon />}
            >
              {t("browse_courses")}
            </Button>
          </Group>
        </Stack>
      </Center>
    </ClientLayout>
  );
};

export default NotFound;
