import { SITE_URL } from "@/constants/site";
import { routing } from "@/i18n/routing";
import type { MetadataRoute } from "next";
import { blogListPath, blogPath, getPublicBlogs } from "@/app/[locale]/blogs/blogs.server";

// Rebuilt at most every 5 minutes, so new posts appear without a deploy.
export const revalidate = 300;

const localized = (pathFor: (locale: string) => string) => ({
  languages: Object.fromEntries(
    routing.locales.map((l) => [l === "mm" ? "my" : l, `${SITE_URL}${pathFor(l)}`]),
  ),
});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blogs = (await getPublicBlogs()) ?? [];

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
