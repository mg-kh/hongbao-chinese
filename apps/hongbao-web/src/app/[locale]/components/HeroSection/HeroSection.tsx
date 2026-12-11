"use client";

import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import { Link } from "@/i18n/navigation";
import { Box, Button, Container, Text, Title } from "@mantine/core";
import {
  IconArrowRight,
  IconCircleCheckFilled,
  IconPlayerPlayFilled,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import ToolsPreviewSection from "@/app/[locale]/components/ToolsPreviewSection/ToolsPreviewSection";
import { trackEvent } from "@/lib/analytics";

/**
 * Staggered entrance; `both` keeps each item hidden until its turn.
 * Literal strings so Tailwind's scanner can generate every class.
 */
const ENTER = {
  0: "motion-safe:[animation:fade-up_0.6s_ease-out_0ms_both]",
  100: "motion-safe:[animation:fade-up_0.6s_ease-out_100ms_both]",
  200: "motion-safe:[animation:fade-up_0.6s_ease-out_200ms_both]",
  250: "motion-safe:[animation:fade-up_0.6s_ease-out_250ms_both]",
  300: "motion-safe:[animation:fade-up_0.6s_ease-out_300ms_both]",
  400: "motion-safe:[animation:fade-up_0.6s_ease-out_400ms_both]",
} as const;

const FEATURE_KEYS = [
  "feature_curriculum",
  "feature_strokes",
  "feature_srs",
] as const;

const HeroSection = () => {
  const t = useTranslations("Home.HeroSection");
  return (
    <Box
      component="section"
      aria-labelledby="hero-heading"
      bg="var(--hb-hero-bg)"
      className="relative overflow-hidden"
    >
      {/* Dot grid, faded towards the edges so it never competes with copy */}
      <Box className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(140,21,21,0.08)_1px,transparent_0)] bg-[length:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]" />
      <Box className="pointer-events-none absolute -top-40 -right-32 w-[520px] h-[520px] rounded-full bg-hongbao-gold-200/50 dark:bg-hongbao-gold-500/10 blur-3xl" />
      <Box className="pointer-events-none absolute top-1/2 -left-48 w-[440px] h-[440px] rounded-full bg-hongbao-red-100/60 dark:bg-hongbao-red-700/15 blur-3xl" />
      {/* Soft fade into the next section */}
      <Box className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-[var(--mantine-color-body)]" />

      <Container size="xl" px={{ base: 16, sm: 24 }} className="relative">
        <div className="grid! grid-cols-1! items-center! gap-12! lg:gap-16! lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]! lg:min-h-[640px]! py-12! sm:py-16! lg:py-14!">
          {/* Copy */}
          <div className="flex! min-w-0! flex-col! gap-6! max-lg:items-center! max-lg:text-center!">
            <div
              className={`inline-flex! w-fit! items-center! gap-2! rounded-full! border! border-hongbao-red-100! dark:border-white/10! bg-[var(--hb-surface)]/80! backdrop-blur-sm! py-1.5! pl-2! pr-4! shadow-sm! ${ENTER[0]}`}
            >
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-hongbao-red-400 opacity-60 motion-safe:animate-ping" />
                <span className="relative inline-flex size-2.5 rounded-full bg-hongbao-red-500" />
              </span>
              <Text size="sm" fw={600} c="var(--hb-accent-text)">
                {t("trusted_badge")}
              </Text>
            </div>

            <Title
              order={1}
              id="hero-heading"
              fw={800}
              className={`text-[2.5rem]! sm:text-6xl! lg:text-[4.1rem]! leading-[1.05]! tracking-tight! text-balance! ${ENTER[100]}`}
            >
              <span className="block bg-gradient-to-r from-hongbao-red-600 via-hongbao-red-500 to-hongbao-orange-500 bg-clip-text text-transparent dark:from-hongbao-red-300 dark:via-hongbao-red-300 dark:to-hongbao-gold-300">
                {t("headline_1")}
              </span>
              <span className="block text-[var(--hb-text)]">
                {t("headline_2")}
              </span>
            </Title>

            <Text
              size="lg"
              c="var(--hb-text-soft)"
              className={`max-w-[540px]! leading-relaxed! text-pretty! ${ENTER[200]}`}
            >
              {t("description")}
            </Text>

            <div
              className={`flex! w-full! flex-col! gap-3! sm:w-auto! sm:flex-row! pt-1! ${ENTER[300]}`}
            >
              <RubyButtonComponent
                component={Link}
                href="/shop"
                onClick={() => trackEvent("hero_cta_click", { cta: "lessons" })}
                size="lg"
                radius="xl"
                rightSection={
                  <IconArrowRight
                    size={18}
                    className="transition-transform! duration-200! group-hover:translate-x-1!"
                  />
                }
                className="group! w-full! sm:w-auto! h-14! px-8! shadow-[0_12px_30px_-10px_rgba(217,30,38,0.55)]! transition-[transform,box-shadow]! duration-200! hover:-translate-y-0.5! hover:shadow-[0_16px_36px_-10px_rgba(217,30,38,0.65)]!"
              >
                {t("lessons_button")}
              </RubyButtonComponent>
              <Button
                component={Link}
                href="/how-it-works"
                onClick={() =>
                  trackEvent("hero_cta_click", { cta: "how_it_works" })
                }
                size="lg"
                radius="xl"
                variant="default"
                leftSection={
                  <span className="flex size-6 items-center justify-center rounded-full bg-hongbao-red-50 dark:bg-white/10 text-hongbao-red-600 dark:text-hongbao-red-300">
                    <IconPlayerPlayFilled size={11} />
                  </span>
                }
                className="w-full! sm:w-auto! h-14! px-6! bg-[var(--hb-surface)]! transition-colors! duration-200! hover:border-hongbao-red-200!"
              >
                {t("how_it_works_button")}
              </Button>
            </div>

            <ul
              className={`flex! flex-wrap! gap-x-5! gap-y-2! max-lg:justify-center! pt-2! ${ENTER[400]}`}
            >
              {FEATURE_KEYS.map((key) => (
                <li key={key} className="flex items-center gap-1.5">
                  <IconCircleCheckFilled
                    size={18}
                    aria-hidden
                    className="shrink-0 text-hongbao-gold-600 dark:text-hongbao-gold-400"
                  />
                  <Text size="sm" fw={500} c="var(--hb-text-soft)">
                    {t(key)}
                  </Text>
                </li>
              ))}
            </ul>
          </div>

          {/* Live product preview - a real, interactive demo beats a stock image */}
          <div className={`relative w-full min-w-0 ${ENTER[250]}`}>
            <Box className="pointer-events-none absolute -inset-6 rounded-[40px] bg-gradient-to-tr from-hongbao-red-100/50 via-hongbao-gold-100/40 to-transparent dark:from-hongbao-red-800/20 dark:via-hongbao-gold-800/10 blur-2xl" />

            <Box className="relative">
              <ToolsPreviewSection />
            </Box>
          </div>
        </div>
      </Container>
    </Box>
  );
};

export default HeroSection;
