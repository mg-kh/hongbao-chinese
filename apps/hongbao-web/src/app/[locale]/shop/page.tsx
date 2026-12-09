import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo.server";
import ShopPage from "@/app/[locale]/shop/components/ShopPage/ShopPage";
import { ShopProductType } from "@/app/[locale]/shop/types/shop.type";

const isShopType = (v?: string): v is ShopProductType =>
  v === "course" || v === "mock-test" || v === "flashcard";

// `?type=` filters are views of the same page: the canonical is always the
// unfiltered /shop, so they don't compete with it in search results.
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/shop">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Seo" });
  return pageMetadata({
    locale,
    pathFor: (l) => `/${l}/shop`,
    title: t("shop_title"),
    description: t("shop_description"),
  });
}

type Props = {
  searchParams: Promise<{ type?: string }>;
};

const Shop = async ({ searchParams }: Props) => {
  const { type } = await searchParams;
  return <ShopPage initialType={isShopType(type) ? type : "all"} />;
};

export default Shop;
