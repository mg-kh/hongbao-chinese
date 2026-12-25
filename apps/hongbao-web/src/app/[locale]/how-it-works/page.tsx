import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo.server";
import PageComponent from "@/app/[locale]/how-it-works/components/PageComponent/PageComponent";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/how-it-works">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "HowItWorks" });
  return pageMetadata({
    locale,
    pathFor: (l) => `/${l}/how-it-works`,
    title: t("title"),
    description: t("intro"),
  });
}

const page = () => <PageComponent />;

export default page;
