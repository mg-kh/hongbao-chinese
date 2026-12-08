import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  blogListPath,
  blogOgImagePath,
  localizedAlternates,
  ogBase,
} from "@/app/[locale]/blogs/blogs.server";
import PageComponent from "@/app/[locale]/blogs/components/PageComponent/PageComponent";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/blogs">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Blogs.ListPage" });
  const title = t("title");
  const description = t("subtitle");
  const image = {
    url: blogOgImagePath(),
    width: 1200,
    height: 630,
    alt: title,
  };

  return {
    // Absolute: the list title already carries the brand.
    title: { absolute: title },
    description,
    alternates: localizedAlternates(locale, blogListPath),
    openGraph: {
      type: "website",
      url: blogListPath(locale),
      title,
      description,
      images: [image],
      ...ogBase(locale),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  };
}

const page = () => {
  return <PageComponent />;
};

export default page;
