"use client";

import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import JourneyRibbonsIllustration from "@/components/icons/JourneyRibbonsIllustration";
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
import useContainer from "./useContainer";

const BeginYourJourneyBanner = () => {
  const t = useTranslations("Home.BeginYourJourneyBanner");
  const { sectionRef } = useContainer();
  return (
    <Box
      ref={sectionRef}
      component="section"
      aria-labelledby="begin-journey-title"
      // fixed dark palette: this banner is dark in both colour schemes
      bg={"#150910"}
      className="relative! overflow-hidden! py-20! md:py-28! lg:py-32! bg-[radial-gradient(ellipse_70%_80%_at_0%_0%,#4a1424_0%,transparent_60%),radial-gradient(ellipse_70%_80%_at_100%_100%,#4a1620_0%,transparent_60%),radial-gradient(ellipse_60%_60%_at_50%_45%,#24101b_0%,#150910_100%)]!"
    >
      {/* Decorative layers */}
      {/* Ribbons sit in opposite corners. Phones are too narrow for one
          centred crop, so they get two copies pinned to each corner. */}
      <JourneyRibbonsIllustration className="pointer-events-none absolute inset-0 hidden h-full w-full md:block" />
      <JourneyRibbonsIllustration
        preserveAspectRatio="xMinYMin slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-60 md:hidden"
      />
      <JourneyRibbonsIllustration
        preserveAspectRatio="xMaxYMax slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-60 md:hidden"
      />
      <Box className="pointer-events-none absolute inset-0 m-auto h-[520px] w-[520px] rounded-full bg-[#ff3d6e]/10 blur-3xl" />
      <Container size={"sm"} px={{ base: 20, sm: 24 }} className="relative!">
        <Stack align="center" className="text-center! gap-5! sm:gap-6!">
          <Badge
            data-journey="badge"
            variant="outline"
            leftSection={<IconFlame size={16} />}
            size="lg"
            className="max-w-full! shadow-[0_0_22px_-4px_rgba(255,106,61,0.55)]!"
            styles={{
              root: {
                height: "auto",
                paddingTop: 8,
                paddingBottom: 8,
                color: "#ffbf7a",
                // gradient hairline border over a dark fill
                border: "1.5px solid transparent",
                background:
                  "linear-gradient(#1f0d16, #1f0d16) padding-box, linear-gradient(90deg, #ffb04a, #ff4a6b) border-box",
              },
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
            data-journey="title"
            order={2}
            c={"white"}
            className="text-[2.25rem]! sm:text-[3.25rem]! lg:text-[3.75rem]! leading-[1.12]! tracking-tight! text-balance! [text-shadow:0_0_40px_rgba(255,255,255,0.12)]"
          >
            {t.rich("title", {
              highlight: (chunks) => (
                <Box
                  component="span"
                  className="bg-linear-to-r from-[#ffd23f] via-[#ff8a3d] to-[#ff3d6e] bg-clip-text text-transparent drop-shadow-[0_0_22px_rgba(255,106,61,0.35)]"
                >
                  {chunks}
                </Box>
              ),
            })}
          </Title>

          <Text
            size="lg"
            c="#d9cdd2"
            data-journey="description"
            className="max-w-[520px]! leading-relaxed! text-pretty!"
          >
            {t("description")}
          </Text>

          <Group
            gap={14}
            wrap="nowrap"
            className="w-full! flex-col! sm:flex-row! sm:w-auto! pt-3!"
          >
            <Box data-journey="cta" className="w-full sm:w-auto">
              <RubyButtonComponent
                component={Link}
                href="/sign-up"
                size="lg"
                radius="md"
                gradient={{ from: "#ff7a2f", to: "#ff2d6a", deg: 90 }}
                className="group w-full! sm:w-auto! shadow-[0_0_28px_-2px_rgba(255,77,90,0.6),inset_0_1px_0_rgba(255,255,255,0.25)]! transition-[translate,box-shadow]! duration-200! hover:-translate-y-0.5! hover:shadow-[0_0_40px_0_rgba(255,77,90,0.75),inset_0_1px_0_rgba(255,255,255,0.25)]! focus-visible:outline-white!"
                rightSection={
                  <IconArrowRight
                    size={18}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                }
              >
                {t("start_with_basics")}
              </RubyButtonComponent>
            </Box>
            <Box data-journey="cta" className="w-full sm:w-auto">
              <Button
                component={Link}
                href="/shop?type=course"
                size="lg"
                radius="md"
                variant="outline"
                color="white"
                className="w-full! sm:w-auto! border-white/20! bg-white/[0.07]! backdrop-blur-md! shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]! transition-colors! duration-200! hover:bg-white/[0.14]! hover:border-white/40!"
              >
                {t("view_all_courses")}
              </Button>
            </Box>
          </Group>
        </Stack>
      </Container>
    </Box>
  );
};

export default BeginYourJourneyBanner;
