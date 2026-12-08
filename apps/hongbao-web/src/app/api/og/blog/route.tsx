import { routing } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";
import { renderBlogOgCard } from "@/app/api/og/blog/blogOgCard";

/** Share card for the blog list page: GET /api/og/blog */
export async function GET() {
  const t = await getTranslations({
    locale: routing.defaultLocale,
    namespace: "Blogs.ListPage",
  });
  return renderBlogOgCard({ title: t("subtitle"), eyebrow: t("title") });
}
