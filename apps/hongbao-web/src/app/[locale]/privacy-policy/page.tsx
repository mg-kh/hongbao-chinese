import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo.server";
import PageComponent from "@/app/[locale]/privacy-policy/components/PageComponent/PageComponent";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/privacy-policy">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "PrivacyPolicy" });
  return pageMetadata({
    locale,
    pathFor: (l) => `/${l}/privacy-policy`,
    title: t("title"),
    description: t("intro"),
  });
}

const page = () => <PageComponent />;

export default page;
