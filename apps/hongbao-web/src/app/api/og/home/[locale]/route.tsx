import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { renderBlogOgCard } from "@/app/api/og/blog/blogOgCard";
import { routing } from "@/i18n/routing";

/** Share card for the home page: GET /api/og/home/:locale */
export async function GET(
  _req: Request,
  { params }: RouteContext<"/api/og/home/[locale]">,
) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return new Response("Not found", { status: 404 });
  }

  const t = await getTranslations({ locale, namespace: "Home.Seo" });
  return renderBlogOgCard({
    title: t("og_title"),
    eyebrow: t("og_eyebrow"),
    footer: "HSK 1–5",
  });
}
