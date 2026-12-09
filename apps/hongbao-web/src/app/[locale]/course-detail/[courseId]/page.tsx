import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cache } from "react";
import { getJson } from "@/app/[locale]/blogs/blogs.server";
import { serializeJsonLd } from "@/app/[locale]/home.server";
import { SITE_NAME, SITE_URL } from "@/constants/site";
import type { TCourseDetail } from "@/hooks/global-data-fetching/useCourseDetail";
import { pageMetadata, productPath, toDescription } from "@/lib/seo.server";
import PageComponent from "@/app/[locale]/course-detail/[courseId]/components/PageComponent/PageComponent";

// The page still renders on the client; this read only feeds the <head> and
// JSON-LD, so crawlers see the real course title. Shared per request.
const getCourse = cache((id: string) =>
  getJson<TCourseDetail>(`course-detail/${encodeURIComponent(id)}`),
);

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/course-detail/[courseId]">): Promise<Metadata> {
  const { locale, courseId } = await params;
  const [t, course] = await Promise.all([
    getTranslations({ locale, namespace: "Seo" }),
    getCourse(courseId),
  ]);
  return pageMetadata({
    locale,
    pathFor: (l) => productPath(l, "course", courseId),
    title: course?.title || t("course_fallback_title"),
    description:
      toDescription(course?.description) || t("course_fallback_description"),
    image: course?.imageUrl,
  });
}

const page = async ({
  params,
}: PageProps<"/[locale]/course-detail/[courseId]">) => {
  const { locale, courseId } = await params;
  const course = await getCourse(courseId);
  // schema.org Course: only emitted when the API gave us real data.
  const jsonLd = course && {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: toDescription(course.description, 500) || course.title,
    url: `${SITE_URL}${productPath(locale, "course", courseId)}`,
    inLanguage: locale === "mm" ? "my" : "en",
    ...(course.imageUrl ? { image: course.imageUrl } : {}),
    ...(course.level ? { educationalLevel: course.level } : {}),
    provider: { "@type": "Organization", name: SITE_NAME, sameAs: SITE_URL },
    ...(course.isFree ? { isAccessibleForFree: true } : {}),
  };

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      )}
      <PageComponent />
    </>
  );
};

export default page;
