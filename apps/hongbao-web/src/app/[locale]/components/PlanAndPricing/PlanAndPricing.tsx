"use client";

import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import SectionTitle from "@/components/SectionTitle/SectionTitle";
import PlanGrid from "@/components/Subscription/PlanGrid/PlanGrid";
import { Link } from "@/i18n/navigation";
import { Container } from "@mantine/core";
import { IconArrowRight } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

const PlanAndPricing = () => {
  const t = useTranslations("Home.PlanAndPricing");
  return (
    // Full width: the page Stack would otherwise shrink it to its content.
    <Container size={"xl"} w="100%" px={{ base: 16, sm: 24 }}>
      <div id="pricing" className="flex! scroll-mt-24! flex-col! gap-8! py-5!">
        <div className="flex! flex-wrap! items-end! justify-between! gap-5!">
          <SectionTitle title={t("title")} subtitle={t("subtitle")} />
          <RubyButtonComponent
            component={Link}
            href="/shop"
            size="md"
            radius="xl"
            rightSection={<IconArrowRight size={18} />}
          >
            {t("see_all_products")}
          </RubyButtonComponent>
        </div>
        <PlanGrid />
      </div>
    </Container>
  );
};

export default PlanAndPricing;
