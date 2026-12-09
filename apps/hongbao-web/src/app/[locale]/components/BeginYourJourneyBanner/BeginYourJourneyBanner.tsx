"use client";

import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import { Link } from "@/i18n/navigation";
import {
  Badge,
  Box,
  Button,
  Container,
  Group,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconArrowRight, IconFlame } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

const BeginYourJourneyBanner = () => {
  const t = useTranslations("Home.BeginYourJourneyBanner");
  return (
    <Box
      component="section"
      aria-labelledby="begin-journey-title"
      bg={"#23192c"}
      className="relative! overflow-hidden! py-16! md:py-24! lg:py-28! bg-[linear-gradient(120deg,#23192c,#3a1a2e,#4a1620,#2b1424,#23192c)]! bg-[length:300%_300%]! motion-safe:animate-[journey-gradient-pan_16s_ease-in-out_infinite]!"
    >
      {/* Decorative layers */}
      <Box className="pointer-events-none absolute inset-0 opacity-60! bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.05)_1px,transparent_0)]! bg-[length:26px_26px]!" />
      <Box className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-hongbao-red-600/25 blur-3xl" />
      <Box className="pointer-events-none absolute -bottom-24 -right-24 w-[320px] h-[320px] rounded-full bg-hongbao-gold-500/15 blur-3xl" />
      <Text
        aria-hidden
        component="span"
        className="pointer-events-none select-none absolute! -left-6! top-1/2! -translate-y-1/2! hidden! md:block! text-[220px]! lg:text-[280px]! leading-none! font-bold! text-white/[0.04]!"
      >
        学
      </Text>
      <Text
        aria-hidden
        component="span"
        className="pointer-events-none select-none absolute! -right-4! top-6! hidden! md:block! text-[140px]! lg:text-[180px]! leading-none! font-bold! text-hongbao-gold-500/[0.07]!"
      >
        中文
      </Text>

      <Container size={"sm"} px={{ base: 20, sm: 24 }} className="relative!">
        <Stack align="center" className="text-center! gap-5! sm:gap-6!">
          <Badge
            variant="filled"
            // scheme-aware tint + ink: a fixed pastel fill turned the
            // (lightened) dark-mode red ink unreadable
            color="var(--hb-tint-red)"
            c="var(--hb-accent-text)"
            leftSection={<IconFlame size={16} />}
            size="md"
            className="shadow-[0_8px_20px_-8px_rgba(0,0,0,0.35)]! max-w-full!"
            styles={{
              root: { height: "auto", paddingTop: 8, paddingBottom: 8 },
              label: {
                whiteSpace: "normal",
                overflow: "visible",
                textOverflow: "unset",
                lineHeight: "var(--hb-lh-tight)",
              },
            }}
          >
            {t("badge")}
          </Badge>

          <Title
            id="begin-journey-title"
            order={2}
            c={"white"}
            className="text-[2.25rem]! sm:text-[3.25rem]! lg:text-[3.75rem]! leading-[1.12]! tracking-tight! text-balance!"
          >
            {t.rich("title", {
              highlight: (chunks) => (
                <Box
                  component="span"
                  className="bg-linear-to-r from-hongbao-gold-400 to-hongbao-red-400 bg-clip-text text-transparent"
                >
                  {chunks}
                </Box>
              ),
            })}
          </Title>

          <Text
            size="lg"
            // fixed ink: this banner is dark in both schemes, and the gray
            // ramp inverts in dark mode
            c="#cbc0b4"
            className="max-w-[520px]! leading-relaxed! text-pretty!"
          >
            {t("description")}
          </Text>

          <Group
            gap={12}
            wrap="nowrap"
            className="w-full! flex-col! sm:flex-row! sm:w-auto! pt-3!"
          >
            <RubyButtonComponent
              component={Link}
              href="/sign-up"
              size="xl"
              className="group w-full! sm:w-auto! shadow-[0_12px_30px_-10px_rgba(220,38,38,0.65)]! transition-transform! duration-200! hover:-translate-y-0.5! focus-visible:outline-white!"
              rightSection={
                <IconArrowRight
                  size={18}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              }
            >
              {t("start_with_basics")}
            </RubyButtonComponent>
            <Button
              component={Link}
              href="/shop?type=course"
              size="xl"
              variant="outline"
              color="white"
              className="w-full! sm:w-auto! border-white/40! transition-colors! duration-200! hover:bg-white/10! hover:border-white/70!"
            >
              {t("view_all_courses")}
            </Button>
          </Group>

        </Stack>
      </Container>
    </Box>
  );
};

export default BeginYourJourneyBanner;
