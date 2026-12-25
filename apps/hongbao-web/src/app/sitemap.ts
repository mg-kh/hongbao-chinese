import { SITE_URL } from "@/constants/site";
import { routing } from "@/i18n/routing";
import type { MetadataRoute } from "next";
import { blogListPath, blogPath, getPublicBlogs } from "@/app/[locale]/blogs/blogs.server";
import { getShopProducts, productPath } from "@/lib/seo.server";

type ChangeFrequency = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;

/** Public, indexable pages without per-item data. Checkout and auth are noindex. */
const STATIC_PAGES: { path: string; changeFrequency: ChangeFrequency; priority: number }[] = [
  { path: "/plans", changeFrequency: "weekly", priority: 0.9 },
  { path: "/shop", changeFrequency: "weekly", priority: 0.9 },
  { path: "/reels", changeFrequency: "daily", priority: 0.7 },
  { path: "/games", changeFrequency: "monthly", priority: 0.7 },
  { path: "/games/word-defense", changeFrequency: "monthly", priority: 0.6 },
  { path: "/games/word-mole", changeFrequency: "monthly", priority: 0.6 },
  { path: "/games/word-shooter", changeFrequency: "monthly", priority: 0.6 },
  { path: "/how-it-works", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.2 },
];

// Rebuilt at most every 5 minutes, so new posts appear without a deploy.
export const revalidate = 300;

const localized = (pathFor: (locale: string) => string) => ({
  languages: {
    ...Object.fromEntries(
      routing.locales.map((l) => [l === "mm" ? "my" : l, `${SITE_URL}${pathFor(l)}`]),
    ),
    // Matches the x-default the pages declare in their <head>.
    "x-default": `${SITE_URL}${pathFor(routing.defaultLocale)}`,
  },
});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [blogs, products] = await Promise.all([
    getPublicBlogs().then((b) => b ?? []),
    getShopProducts(),
  ]);

  return routing.locales.flatMap((locale) => [
    {
      url: `${SITE_URL}/${locale}`,
      changeFrequency: "weekly" as const,
      priority: 1,
      alternates: localized((l) => `/${l}`),
    },
    {
      url: `${SITE_URL}${blogListPath(locale)}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
      alternates: localized(blogListPath),
    },
    ...STATIC_PAGES.map(({ path, changeFrequency, priority }) => ({
      url: `${SITE_URL}/${locale}${path}`,
      changeFrequency,
      priority,
      alternates: localized((l) => `/${l}${path}`),
    })),
    ...products.map((p) => ({
      url: `${SITE_URL}${productPath(locale, p.type, p.id)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      alternates: localized((l) => productPath(l, p.type, p.id)),
      ...(p.imageUrl ? { images: [p.imageUrl] } : {}),
    })),
    ...blogs.map((blog) => ({
      url: `${SITE_URL}${blogPath(locale, blog.slug)}`,
      lastModified: blog.updatedAt ?? blog.publishedAt ?? undefined,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: localized((l) => blogPath(l, blog.slug)),
      ...(blog.coverImage ? { images: [blog.coverImage] } : {}),
    })),
  ]);
}
