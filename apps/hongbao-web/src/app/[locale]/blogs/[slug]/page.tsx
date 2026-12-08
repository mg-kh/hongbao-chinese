import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  blogJsonLd,
  blogOgImagePath,
  blogPath,
  getPublicBlog,
  localizedAlternates,
  ogBase,
} from "@/app/[locale]/blogs/blogs.server";
import PageComponent from "@/app/[locale]/blogs/[slug]/components/PageComponent/PageComponent";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/blogs/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const blog = await getPublicBlog(slug);

  if (!blog) {
    const t = await getTranslations({ locale, namespace: "Blogs.DetailPage" });
    return { title: t("not_found_title"), robots: { index: false } };
  }

  const pathFor = (l: string) => blogPath(l, blog.slug);
  // The post's first body image when it has one, else the generated card.
  const image = blog.coverImage
    ? { url: blog.coverImage, alt: blog.title }
    : {
        url: blogOgImagePath(blog.slug),
        width: 1200,
        height: 630,
        alt: blog.title,
      };

  return {
    title: blog.title,
    description: blog.excerpt,
    alternates: localizedAlternates(locale, pathFor),
    openGraph: {
      type: "article",
      url: pathFor(locale),
      title: blog.title,
      description: blog.excerpt,
      images: [image],
      publishedTime: blog.publishedAt ?? undefined,
      modifiedTime: blog.updatedAt ?? undefined,
      section: blog.category.name,
      tags: [blog.category.name, blog.subCategory?.name].filter(
        (tag): tag is string => !!tag,
      ),
      ...ogBase(locale),
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: blog.excerpt,
      images: [image.url],
    },
  };
}

const page = async ({ params }: PageProps<"/[locale]/blogs/[slug]">) => {
  const { locale, slug } = await params;
  const blog = await getPublicBlog(slug);

  return (
    <>
      {blog && (
        <script
          type="application/ld+json"
          // `<` escaped so post text can never close the script tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(blogJsonLd(blog, locale)).replace(
              /</g,
              "\\u003c",
            ),
          }}
        />
      )}
      <PageComponent />
    </>
  );
};

export default page;
