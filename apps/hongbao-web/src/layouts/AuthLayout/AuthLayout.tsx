"use client";

import { HOME } from "@/constants/ClientRoutes";
import { Link } from "@/i18n/navigation";
import {
  ActionIcon,
  Box,
  Group,
  Image,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  IconArrowLeft,
  IconCards,
  IconCertificate,
  IconPlayerPlay,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";

const FEATURES = [
  { key: "feature_courses", icon: IconPlayerPlay },
  { key: "feature_mock_tests", icon: IconCertificate },
  { key: "feature_flashcards", icon: IconCards },
] as const;

/**
 * Shared shell for /sign-in and /sign-up: a brand panel on the left (lg+)
 * in the same wine-dark gradient as BeginYourJourneyBanner, and the Clerk
 * card on the right. Clerk's own look lives in clerkAppearance.ts.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("Auth.AuthLayout");

  return (
    <Box className="min-h-dvh! grid! lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]!">
      {/* Brand panel - dark in both schemes */}
      <Box
        component="aside"
        className="relative! hidden! lg:flex! flex-col! justify-between! overflow-clip! p-12! xl:p-16! bg-[linear-gradient(120deg,#23192c,#3a1a2e,#4a1620,#2b1424,#23192c)]! bg-[length:300%_300%]! motion-safe:animate-[journey-gradient-pan_16s_ease-in-out_infinite]!"
      >
        <Box className="pointer-events-none absolute inset-0 opacity-60! bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.05)_1px,transparent_0)]! bg-[length:26px_26px]!" />
        <Box className="pointer-events-none absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full bg-hongbao-red-600/25 blur-3xl" />
        <Box className="pointer-events-none absolute -bottom-24 -right-24 w-[320px] h-[320px] rounded-full bg-hongbao-gold-500/15 blur-3xl" />
        <Text
          aria-hidden
          component="span"
          className="pointer-events-none select-none absolute! -right-10! bottom-0! text-[300px]! xl:text-[360px]! leading-none! font-bold! text-white/[0.04]!"
        >
          学
        </Text>

        <Link
          href={HOME}
          className="relative flex w-fit items-center gap-3"
          aria-label={t("back_to_home_aria")}
        >
          <Image src="/assets/logo.svg" alt="" w={48} h={48} />
          <Stack gap={0}>
            <Text
              fw={800}
              c="white"
              className="text-xl! leading-tight! tracking-tight!"
            >
              Hong Bao
            </Text>
            <Text
              fw={600}
              c="var(--color-ondark-gold)"
              className="text-xs! uppercase! tracking-[0.12em]!"
            >
              {t("tagline")}
            </Text>
          </Stack>
        </Link>

        <Stack gap={28} className="relative! max-w-md!">
          <Text
            fw={600}
            size="xs"
            className="uppercase! tracking-[0.2em]!"
            c="var(--color-ondark-gold)"
          >
            {t("eyebrow")}
          </Text>
          <Title
            order={1}
            c="white"
            className="text-4xl! xl:text-5xl! leading-[var(--hb-lh-tight)]!"
          >
            {t("headline")}
          </Title>
          <Text c="rgba(255,255,255,0.72)" size="lg">
            {t("subtitle")}
          </Text>

          <Stack gap={14} mt={8}>
            {FEATURES.map(({ key, icon: Icon }) => (
              <Group key={key} gap={14} wrap="nowrap">
                <ThemeIcon
                  size={36}
                  radius="md"
                  variant="light"
                  className="bg-white/10! text-[var(--color-ondark-gold)]! ring-1! ring-white/10!"
                >
                  <Icon size={18} />
                </ThemeIcon>
                <Text c="rgba(255,255,255,0.88)">{t(key)}</Text>
              </Group>
            ))}
          </Stack>
        </Stack>

        <Text size="sm" c="rgba(255,255,255,0.45)" className="relative!">
          红包中文 · {t("footer")}
        </Text>
      </Box>

      {/* Form side */}
      <Box className="relative! flex! flex-col! bg-[var(--hb-hero-bg)]! overflow-clip!">
        <Box className="pointer-events-none absolute -top-40 right-0 w-[420px] h-[420px] rounded-full bg-hongbao-gold-500/10 blur-3xl" />
        <Box className="pointer-events-none absolute -bottom-40 -left-20 w-[420px] h-[420px] rounded-full bg-hongbao-red-500/10 blur-3xl" />

        <Group
          justify="space-between"
          className="relative! px-4! sm:px-8! h-16!"
        >
          <ActionIcon
            variant="subtle"
            color="gray"
            size="lg"
            radius="xl"
            component={Link}
            href={HOME}
            c="var(--hb-text)"
            aria-label={t("back_to_home_aria")}
          >
            <IconArrowLeft size={20} />
          </ActionIcon>
          <Box component={Link} href={HOME} className="lg:hidden!">
            <Image src="/assets/logo.svg" alt="Hong Bao" h={36} w="auto" />
          </Box>
          <Box w={34} className="lg:hidden!" />
        </Group>

        <Box className="relative! flex-1! flex! items-start! sm:items-center! justify-center! px-4! pb-10! pt-2!">
          {children}
        </Box>
      </Box>
    </Box>
  );
}
