import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo.server";
import WordDefensePage from "@/app/[locale]/games/word-defense/components/WordDefensePage/WordDefensePage";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/games/word-defense">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Games.WordDefense" });
  return pageMetadata({
    locale,
    pathFor: (l) => `/${l}/games/word-defense`,
    title: t("title"),
    description: t("intro"),
  });
}

const page = () => <WordDefensePage />;

export default page;
