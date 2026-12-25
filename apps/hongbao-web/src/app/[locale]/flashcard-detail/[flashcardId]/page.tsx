import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getJson } from "@/app/[locale]/blogs/blogs.server";
import type { TFlashcardDetail } from "@/hooks/global-data-fetching/useFlashcardDetail";
import { pageMetadata, productPath } from "@/lib/seo.server";
import PageComponent from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/PageComponent";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/flashcard-detail/[flashcardId]">): Promise<Metadata> {
  const { locale, flashcardId } = await params;
  const [t, deck] = await Promise.all([
    getTranslations({ locale, namespace: "Seo" }),
    getJson<TFlashcardDetail>(
      `all-flashcards/${encodeURIComponent(flashcardId)}`,
    ),
  ]);
  return pageMetadata({
    locale,
    pathFor: (l) => productPath(l, "flashcard", flashcardId),
    title: deck?.name || t("flashcard_fallback_title"),
    description: deck
      ? t("flashcard_description", { name: deck.name, count: deck.cardCount })
      : t("shop_description"),
    image: deck?.imageUrl,
  });
}

const page = () => {
  return <PageComponent />;
};

export default page;
