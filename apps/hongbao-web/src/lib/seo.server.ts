import type { Metadata } from "next";
import {
  getJson,
  localizedAlternates,
  ogBase,
} from "@/app/[locale]/blogs/blogs.server";
import { homeOgImagePath } from "@/app/[locale]/home.server";
import type { TShopProductRes } from "@/app/[locale]/shop/types/shop.type";

/**
 * Shared <head> builder for public pages: canonical + hreflang alternates,
 * Open Graph and Twitter tags. A page's `openGraph` replaces the layout's
 * entirely, so every page needs the full set, not just a title.
 */
export const pageMetadata = ({
  locale,
  pathFor,
  title,
  description,
  image,
  imageAlt,
}: {
  locale: string;
  /** Locale -> path of this page, e.g. (l) => `/${l}/shop`. */
  pathFor: (locale: string) => string;
  title: string;
  description: string;
  /** Absolute or root-relative URL. Defaults to the site's share card. */
  image?: string | null;
  imageAlt?: string;
}): Metadata => {
  const images = [
    image
      ? { url: image, alt: imageAlt ?? title }
      : {
          url: homeOgImagePath(locale),
          width: 1200,
          height: 630,
          alt: imageAlt ?? title,
        },
  ];

  return {
    title,
    description,
    alternates: localizedAlternates(locale, pathFor),
    openGraph: {
      type: "website",
      url: pathFor(locale),
      title,
      description,
      images,
      ...ogBase(locale),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images.map(({ url, alt }) => ({ url, alt })),
    },
  };
};

/**
 * For pages with nothing to rank (cart, checkout, auth, error screens):
 * keep them out of the index but let crawlers follow their links. Prefer this
 * over a robots.txt Disallow, which hides the noindex from the crawler.
 */
export const NO_INDEX: Metadata = {
  robots: { index: false, follow: true },
};

/** Plain-text meta description from API text that may contain HTML. */
export const toDescription = (text: string | null | undefined, max = 160) => {
  const plain = (text ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : cut.length)}…`;
};

/** Every course, mock test and flashcard deck in the store, for the sitemap. */
export const getShopProducts = async () =>
  (await getJson<TShopProductRes[]>("shop/all-products?type=all")) ?? [];

export const productPath = (
  locale: string,
  type: TShopProductRes["type"],
  id: string,
) => {
  const segment =
    type === "course"
      ? "course-detail"
      : type === "mock-test"
        ? "mock-test-detail"
        : "flashcard-detail";
  return `/${locale}/${segment}/${encodeURIComponent(id)}`;
};
