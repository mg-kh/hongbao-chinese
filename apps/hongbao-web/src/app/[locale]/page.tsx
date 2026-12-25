import MobileBottomNav from "@/components/Navbar/MobileBottomNav/MobileBottomNav";
import { publicBottomNavItems } from "@/components/Navbar/MobileBottomNav/publicNavItems";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Stack } from "@mantine/core";
import BeginYourJourneyBanner from "@/app/[locale]/components/BeginYourJourneyBanner/BeginYourJourneyBanner";
import FaqSection from "@/app/[locale]/components/FaqSection/FaqSection";
import FestiveGreetingSection from "@/app/[locale]/components/FestiveGreetingSection/FestiveGreetingSection";
import HeroSection from "@/app/[locale]/components/HeroSection/HeroSection";
import InstallAppSection from "@/app/[locale]/components/InstallAppSection/InstallAppSection";
import PlanAndPricing from "@/app/[locale]/components/PlanAndPricing/PlanAndPricing";
import StudentReview from "@/app/[locale]/components/StudentReview/StudentReview";
import UserGuideVideo from "@/app/[locale]/components/UserGuideVideo/LazyUserGuideVideo";
import WeOffer from "@/app/[locale]/components/WeOffer/WeOffer";
import {
  getHomeFaqs,
  homeJsonLd,
  homeMetadata,
  serializeJsonLd,
} from "@/app/[locale]/home.server";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return homeMetadata(locale);
}

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  const [jsonLd, faqs] = await Promise.all([
    homeJsonLd(locale),
    getHomeFaqs(locale),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      {/* The bottom bar reserves its own space, so this only needs the
          footer hidden on mobile. */}
      <ClientLayout size={"100%"} p={0} hideFooterOnMobile>
        {/* Only during a festival set in Dashboard > General > Festive Greetings */}
        <FestiveGreetingSection />
        <Stack gap={50}>
          <HeroSection />
          <UserGuideVideo />
          <InstallAppSection />
          <WeOffer />
          <StudentReview />
          <PlanAndPricing />
          <BeginYourJourneyBanner />
        </Stack>
        {/* Outside the Stack so it butts against the banner with no gap. */}
        {/* Dashboard > General > FAQs, or the built-in questions */}
        <FaqSection items={faqs} />

        {/* Mirrors the header's primary nav, which collapses behind the burger
          on mobile - and keeps the Privacy link reachable now that the
          footer is hidden there. */}
        <MobileBottomNav items={publicBottomNavItems} />
      </ClientLayout>
    </>
  );
}
