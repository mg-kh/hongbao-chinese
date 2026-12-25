import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { pageMetadata } from "@/lib/seo.server";
import ReelsEntry from "@/app/[locale]/reels/components/ReelsEntry/ReelsEntry";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/reels">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Reels" });
  return pageMetadata({
    locale,
    pathFor: (l) => `/${l}/reels`,
    title: t("meta_title"),
    description: t("meta_description"),
  });
}

// Home or feed is read from the query string.
const page = () => (
  <Suspense>
    <ReelsEntry />
  </Suspense>
);

export default page;
