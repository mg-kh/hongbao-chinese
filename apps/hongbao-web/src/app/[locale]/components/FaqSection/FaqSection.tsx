"use client";

import SectionTitle from "@/components/SectionTitle/SectionTitle";
import { Link } from "@/i18n/navigation";
import { Accordion, Box, Container, Text } from "@mantine/core";
import { ArrowRightIcon, ChatCircleDotsIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";

/** One question, from the API (Dashboard > General > FAQs) or the fallback copy. */
export type TFaqItem = { id: string; question: string; answer: string };

const FaqSection = ({ items }: { items: TFaqItem[] }) => {
  const t = useTranslations("Home.Faq");

  if (!items.length) return null;

  return (
    <Box
      component="section"
      id="faq"
      aria-label={t("title")}
      className="relative! overflow-hidden! bg-surface!"
    >
      <Box className="pointer-events-none absolute -top-24 right-[6%] h-[360px] w-[360px] rounded-full bg-hongbao-gold-200/20 blur-[110px]!" />
      <Container size={"xl"} px={{ base: 16, sm: 24 }} className="relative!">
        <Box className="grid! grid-cols-1! gap-10! py-14! sm:py-20! md:py-24! lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]! lg:gap-16!">
          <Box className="flex! flex-col! gap-8! lg:sticky! lg:top-28! lg:self-start!">
            <SectionTitle
              eyebrow={t("eyebrow")}
              title={t("title")}
              subtitle={t("subtitle")}
            />

            <Box className="flex! items-start! gap-4! rounded-2xl! border! border-gray-200! bg-hongbao-cream-50/60! p-5!">
              <Box className="flex! h-11! w-11! shrink-0! items-center! justify-center! rounded-xl! bg-gradient-to-br! from-hongbao-red-500! to-hongbao-maroon-600! text-white! shadow-sm! shadow-hongbao-red-500/30!">
                <ChatCircleDotsIcon size={22} weight="fill" />
              </Box>
              <Box className="flex! flex-col! gap-1!">
                <Text fw={700} c="var(--hb-accent-strong)">
                  {t("more_title")}
                </Text>
                <Text size="sm" c="gray.6" className="leading-relaxed!">
                  {t("more_body")}
                </Text>
                <Link
                  href="/how-it-works"
                  className="group mt-1 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[var(--hb-accent-text)] hover:underline"
                >
                  {t("more_link")}
                  <ArrowRightIcon
                    size={14}
                    weight="bold"
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>
              </Box>
            </Box>
          </Box>

          <Accordion
            variant="separated"
            radius={16}
            chevronPosition="right"
            defaultValue={items[0].id}
            classNames={{
              item: "border! border-gray-200! bg-surface! transition-colors! duration-200! data-[active]:border-hongbao-red-200! data-[active]:bg-hongbao-cream-50/40!",
              control: "py-1! hover:bg-hongbao-cream-50/60!",
              label: "font-semibold! text-[var(--hb-accent-strong)]!",
              content: "pt-0!",
            }}
          >
            {items.map((item) => (
              <Accordion.Item key={item.id} value={item.id}>
                <Accordion.Control>{item.question}</Accordion.Control>
                <Accordion.Panel>
                  <Text
                    size="sm"
                    c="gray.7"
                    className="leading-relaxed! whitespace-pre-line!"
                  >
                    {item.answer}
                  </Text>
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion>
        </Box>
      </Container>
    </Box>
  );
};

export default FaqSection;
