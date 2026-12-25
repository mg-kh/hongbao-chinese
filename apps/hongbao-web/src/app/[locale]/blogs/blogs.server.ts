import { OG_LOCALE, SITE_NAME, SITE_URL } from "@/constants/site";
import { routing } from "@/i18n/routing";
import { TBlog, TBlogDetail } from "@/types/blog.type";
import type { Metadata } from "next";
import { cache } from "react";

/**
 * Server-side reads of the public blog API, for metadata, OG images and the
 * sitemap. The pages themselves still fetch on the client; these only feed
 * the <head>, so crawlers (Facebook, X, Telegram, Google...) see real titles.
 */

const REVALIDATE_SECONDS = 300;

const apiUrl = (path: string) =>
  new URL(path, process.env.NEXT_PUBLIC_BASE_API_URL).toString();

export const getJson = async <T>(path: string): Promise<T | null> => {
  try {
    const res = await fetch(apiUrl(path), {
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: T };
    return body?.data ?? null;
  } catch {
    // Metadata must never take the page down: fall back to generic tags.
    return null;
  }
};

/** Memoized per request, so metadata + JSON-LD share one fetch. */
export const getPublicBlog = cache((slug: string) =>
  getJson<TBlogDetail>(`blogs/${encodeURIComponent(slug)}`),
);

export const getPublicBlogs = cache(() => getJson<TBlog[]>("blogs"));

export const blogListPath = (locale: string) => `/${locale}/blogs`;

export const blogPath = (locale: string, slug: string) =>
  `/${locale}/blogs/${encodeURIComponent(slug)}`;

/** Generated 1200x630 share card, used when a post has no cover image. */
export const blogOgImagePath = (slug?: string) =>
  slug ? `/api/og/blog/${encodeURIComponent(slug)}` : "/api/og/blog";

/** hreflang alternates for every app locale, plus the canonical URL. */
export const localizedAlternates = (
  locale: string,
  pathFor: (locale: string) => string,
): Metadata["alternates"] => ({
  canonical: pathFor(locale),
  languages: {
    ...Object.fromEntries(
      routing.locales.map((l) => [l === "mm" ? "my" : l, pathFor(l)]),
    ),
    "x-default": pathFor(routing.defaultLocale),
  },
});

/** Open Graph fields every blog page repeats (a page's openGraph replaces the layout's). */
export const ogBase = (locale: string) => ({
  siteName: SITE_NAME,
  locale: OG_LOCALE[locale] ?? OG_LOCALE.en,
  alternateLocale: Object.entries(OG_LOCALE)
    .filter(([l]) => l !== locale)
    .map(([, og]) => og),
});

/** schema.org BlogPosting, rendered as JSON-LD on the post page. */
export const blogJsonLd = (blog: TBlogDetail, locale: string) => {
  const url = `${SITE_URL}${blogPath(locale, blog.slug)}`;
  const publisher = {
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/icons/icon-512.png`,
    },
  };

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    headline: blog.title,
    description: blog.excerpt,
    image: [blog.coverImage ?? `${SITE_URL}${blogOgImagePath(blog.slug)}`],
    datePublished: blog.publishedAt ?? undefined,
    dateModified: blog.updatedAt ?? blog.publishedAt ?? undefined,
    articleSection: blog.category.name,
    inLanguage: locale === "mm" ? "my" : "en",
    author: publisher,
    publisher,
  };
};
