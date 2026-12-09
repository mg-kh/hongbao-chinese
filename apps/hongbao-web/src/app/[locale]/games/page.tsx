import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo.server";
import GamesHubPage from "@/app/[locale]/games/components/GamesHubPage/GamesHubPage";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/games">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Games.Hub" });
  return pageMetadata({
    locale,
    pathFor: (l) => `/${l}/games`,
    title: t("title"),
    description: t("subtitle"),
  });
}

const page = () => <GamesHubPage />;

export default page;
