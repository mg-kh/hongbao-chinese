import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import WordMolePage from "@/app/[locale]/games/word-mole/components/WordMolePage/WordMolePage";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/games/word-mole">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Games.WordMole" });
  return { title: t("title"), description: t("intro") };
}

const page = () => <WordMolePage />;

export default page;
