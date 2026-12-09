"use client";

import { Link } from "@/i18n/navigation";
import {
  ActionIcon,
  Box,
  Container,
  Divider,
  Group,
  Skeleton,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import {
  IconArrowRight,
  IconArrowUp,
  IconMail,
  IconUsers,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import LanguageSwitch from "@/components/LanguageSwitch/LanguageSwitch";
import FooterColumn from "@/app/[locale]/components/Footer/components/FooterColumn/FooterColumn";
import FooterLink, {
  footerLinkClass,
} from "@/app/[locale]/components/Footer/components/FooterLink/FooterLink";
import useContainer from "@/app/[locale]/components/Footer/useContainer";
import { CONTACT_EMAIL } from "@/constants/site";

const Footer = () => {
  const t = useTranslations("Footer");
  const {
    visibleCourses,
    isCoursesLoading,
    reviewFormLinks,
    socials,
    scrollToTop,
  } = useContainer();

  // Always-dark band in both schemes, so it uses fixed warm inks instead of
  // the gray ramp (which inverts in dark mode and would turn light text dark).
  return (
    <footer>
      {/* brand accent line */}
      <div
        aria-hidden
        className="h-1 bg-gradient-to-r from-hongbao-red-600 via-hongbao-cream-500 to-hongbao-maroon-500"
      />
      <Box pt={{ base: 48, md: 72 }} pb={{ base: 28, md: 36 }} bg="dark.9">
        <Container size="xl" px={{ base: 16, sm: 24 }}>
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-12">
            {/* Brand, trust signal, contact */}
            <div className="col-span-2 md:col-span-12 lg:col-span-4">
              <Stack gap="md" maw={380}>
                <Link href="/" aria-label="Hong Bao" className="w-fit">
                  <Group
                    gap={10}
                    align="center"
                    bg="#fff8f2"
                    px={14}
                    py={8}
                    bdrs={14}
                    wrap="nowrap"
                  >
                    <Image
                      src="/assets/logo.svg"
                      width={48}
                      height={48}
                      alt=""
                    />
                    <Stack gap={0}>
                      <Text fw={800} size="lg" c="hongbao-red.6" lh={1.2}>
                        Hong Bao
                      </Text>
                      <Text fw={600} size="sm" c="#5f5650">
                        {t("tagline")}
                      </Text>
                    </Stack>
                  </Group>
                </Link>

                <Text c="#cbc0b4" size="sm" lh={1.7}>
                  {t("description")}
                </Text>

                <div className="flex items-center gap-2">
                  <IconUsers
                    size={16}
                    className="shrink-0 text-hongbao-cream-500"
                  />
                  <Text size="sm" fw={600} c="#dcd3c9">
                    {t("trusted_by")}
                  </Text>
                </div>

                {CONTACT_EMAIL && (
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    aria-label={`${t("email_us")}: ${CONTACT_EMAIL}`}
                    className={`flex! w-fit! items-center! gap-2! ${footerLinkClass}`}
                  >
                    <IconMail size={16} />
                    {CONTACT_EMAIL}
                  </a>
                )}

                {socials.length > 0 && (
                  <Stack gap={8}>
                    <Text size="xs" c="#a89d91">
                      {t("follow_us")}
                    </Text>
                    <div className="flex gap-2.5">
                      {socials.map(({ key, href, label, Icon }) => (
                        <ActionIcon
                          key={key}
                          component="a"
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${label} ${t("opens_new_tab")}`}
                          variant="filled"
                          color="dark.6"
                          radius="xl"
                          size={40}
                          className="text-[#cbc0b4]! transition-colors! duration-200! hover:bg-hongbao-red-600! hover:text-white!"
                        >
                          <Icon size={18} />
                        </ActionIcon>
                      ))}
                    </div>
                  </Stack>
                )}
              </Stack>
            </div>

            <FooterColumn
              id="footer-courses"
              title={t("courses")}
              className="col-span-2 sm:col-span-1 md:col-span-4 lg:col-span-3"
            >
              {isCoursesLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <li key={i}>
                      <Skeleton
                        height={12}
                        width="70%"
                        radius="sm"
                        opacity={0.15}
                      />
                    </li>
                  ))
                : visibleCourses.map((c) => (
                    <li key={c.id}>
                      <FooterLink
                        href={`/course-detail/${c.id}`}
                        title={c.title}
                        className="line-clamp-1"
                      >
                        {c.title}
                      </FooterLink>
                    </li>
                  ))}
              <li className="pt-1">
                <Link
                  href="/shop"
                  className="group inline-flex! items-center! gap-1! text-sm! font-semibold! text-hongbao-red-300! transition-colors! duration-200! hover:text-ondark-red! focus-visible:underline! focus-visible:outline-none!"
                >
                  {t("all_courses")}
                  <IconArrowRight
                    size={14}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            </FooterColumn>

            <FooterColumn
              id="footer-explore"
              title={t("explore")}
              className="col-span-1 md:col-span-4 lg:col-span-2"
            >
              <li>
                <FooterLink href="/">{t("home")}</FooterLink>
              </li>
              <li>
                <FooterLink href="/shop">{t("shop")}</FooterLink>
              </li>
              <li>
                <FooterLink href="/blogs">{t("blogs")}</FooterLink>
              </li>
              <li>
                <FooterLink href="/how-it-works">
                  {t("how_it_works")}
                </FooterLink>
              </li>
            </FooterColumn>

            <FooterColumn
              id="footer-support"
              title={t("support")}
              className="col-span-1 md:col-span-4 lg:col-span-3"
            >
              {CONTACT_EMAIL && (
                <li>
                  <FooterLink href={`mailto:${CONTACT_EMAIL}`}>
                    {t("contact_us")}
                  </FooterLink>
                </li>
              )}
              <li>
                <FooterLink href="/privacy-policy">
                  {t("privacy_policy")}
                </FooterLink>
              </li>
              {/* Managed in Dashboard > General > Review Form Links. */}
              {reviewFormLinks.map((link) => (
                <li key={link.id}>
                  <FooterLink
                    href={link.url}
                    external
                    title={link.description ?? undefined}
                  >
                    {link.title}
                  </FooterLink>
                </li>
              ))}
            </FooterColumn>
          </div>

          <Divider color="dark.5" mt={{ base: 40, md: 56 }} mb={20} />

          {/* Bottom bar */}
          <div className="flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Text c="#a89d91" size="xs">
              {t("copyright", { year: new Date().getFullYear() })}
            </Text>
            <div className="flex items-center gap-3">
              <LanguageSwitch />
              <UnstyledButton
                onClick={scrollToTop}
                aria-label={t("back_to_top")}
                className="flex! h-10! items-center! gap-1.5! rounded-full! border! border-[#3a332e]! px-3.5! text-xs! font-semibold! text-[#cbc0b4]! transition-colors! duration-200! hover:border-hongbao-red-400! hover:text-white! focus-visible:outline-2! focus-visible:outline-hongbao-red-400!"
              >
                <IconArrowUp size={14} />
                <span className="hidden sm:inline">{t("back_to_top")}</span>
              </UnstyledButton>
            </div>
          </div>
        </Container>
      </Box>
    </footer>
  );
};

export default Footer;
