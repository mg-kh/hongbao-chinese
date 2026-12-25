import PlanGrid from "@/components/Subscription/PlanGrid/PlanGrid";
import MobileBottomNav from "@/components/Navbar/MobileBottomNav/MobileBottomNav";
import { publicBottomNavItems } from "@/components/Navbar/MobileBottomNav/publicNavItems";
import SectionTitle from "@/components/SectionTitle/SectionTitle";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { pageMetadata } from "@/lib/seo.server";
import { Container } from "@mantine/core";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/plans">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Seo" });
  return pageMetadata({
    locale,
    pathFor: (l) => `/${l}/plans`,
    title: t("plans_title"),
    description: t("plans_description"),
  });
}

const PlansPage = async ({ params }: PageProps<"/[locale]/plans">) => {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: "Home.PlanAndPricing",
  });

  return (
    <ClientLayout size="100%" p={0} hideFooterOnMobile>
      <Container size="xl" px={{ base: 16, sm: 24 }}>
        <div className="flex! flex-col! gap-7! py-6! md:py-10!">
          <SectionTitle title={t("title")} subtitle={t("subtitle")} />
          <PlanGrid />
        </div>
      </Container>
      <MobileBottomNav items={publicBottomNavItems} />
    </ClientLayout>
  );
};

export default PlansPage;
