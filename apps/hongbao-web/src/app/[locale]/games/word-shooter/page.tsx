import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo.server";
import WordShooterPage from "@/app/[locale]/games/word-shooter/components/WordShooterPage/WordShooterPage";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/games/word-shooter">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Games.WordShooter" });
  return pageMetadata({
    locale,
    pathFor: (l) => `/${l}/games/word-shooter`,
    title: t("title"),
    description: t("intro"),
  });
}

const page = () => <WordShooterPage />;

export default page;
