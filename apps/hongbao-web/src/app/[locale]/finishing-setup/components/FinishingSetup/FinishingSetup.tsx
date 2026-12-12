"use client";

import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Button, Center, Loader, Stack, Text } from "@mantine/core";
import { ArrowClockwiseIcon, SignOutIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import useContainer from "./useContainer";

const FinishingSetup = () => {
  const t = useTranslations("FinishingSetup");
  const { status, retry, handleSignOut } = useContainer();

  return (
    <ClientLayout>
      <Center h={300}>
        {status === "working" ? (
          <Stack align="center" gap={8}>
            <Loader color="hongbao-red" />
            <Text size="lg" fw={600}>
              {t("title")}
            </Text>
            <Text c="gray.6">{t("description")}</Text>
          </Stack>
        ) : (
          <Stack align="center" gap={8} maw={420} ta="center">
            <Text size="lg" fw={600}>
              {t("failed_title")}
            </Text>
            <Text c="gray.6">{t("failed_description")}</Text>
            <RubyButtonComponent
              mt={8}
              leftSection={<ArrowClockwiseIcon />}
              onClick={() => void retry()}
            >
              {t("try_again")}
            </RubyButtonComponent>
            <Button
              variant="subtle"
              color="gray"
              leftSection={<SignOutIcon />}
              onClick={() => void handleSignOut()}
            >
              {t("sign_out")}
            </Button>
          </Stack>
        )}
      </Center>
    </ClientLayout>
  );
};

export default FinishingSetup;
