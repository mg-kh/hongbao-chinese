"use client";

import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import MobileBottomNav from "@/components/Navbar/MobileBottomNav/MobileBottomNav";
import { publicBottomNavItems } from "@/components/Navbar/MobileBottomNav/publicNavItems";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import RichTextContent from "@/components/RichTextContent/RichTextContent";
import usePublicPrivacyPolicy from "@/hooks/global-data-fetching/usePublicPrivacyPolicy";
import { Box, Divider, Stack, Text } from "@mantine/core";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { policySections } from "@/app/[locale]/privacy-policy/components/PageComponent/policy.data";
import PolicySection from "@/app/[locale]/privacy-policy/components/PageComponent/components/PolicySection/PolicySection";

const PageComponent = () => {
  const t = useTranslations("PrivacyPolicy");
  const format = useFormatter();
  // Policy written in the dashboard wins; without one (or if the request
  // fails) the built-in sections below are shown.
  const { policy, isLoading } = usePublicPrivacyPolicy(useLocale());
  const lastUpdated = policy
    ? format.dateTime(new Date(policy.updatedAt), { dateStyle: "long" })
    : t("last_updated_date");
  return (
    <ClientLayout size="md" px={{ base: 16, sm: 24 }} hideFooterOnMobile>
      {isLoading ? (
        <LoaderComponent h="60vh" />
      ) : (
        <Stack gap={0} className="py-10! sm:py-14!">
          {/* header */}
          <Stack gap={6}>
            <Text
              component="h1"
              fw={800}
              className="text-2xl! sm:text-3xl! text-gray-900! tracking-tight!"
            >
              {t("title")}
            </Text>
            {!policy && (
              <Text size="sm" c="gray.6" className="leading-relaxed!">
                {t("intro")}
              </Text>
            )}
            <Text size="xs" c="gray.5">
              {t("last_updated", { date: lastUpdated })}
            </Text>
          </Stack>

          <Divider my={{ base: 28, sm: 36 }} color="gray.2" />

          {policy ? (
            // `rte-content` mirrors the editor's typography.
            <RichTextContent html={policy.content} className="rte-content" />
          ) : (
            <Stack gap={32}>
              {policySections.map((section, i) => (
                <Box key={section.id}>
                  <PolicySection section={section} />
                  {i < policySections.length - 1 && (
                    <Divider mt={32} color="gray.1" />
                  )}
                </Box>
              ))}
            </Stack>
          )}
        </Stack>
      )}

      {/* mobile: replaces the footer with the shared public bottom bar */}
      <MobileBottomNav items={publicBottomNavItems} />
    </ClientLayout>
  );
};

export default PageComponent;
