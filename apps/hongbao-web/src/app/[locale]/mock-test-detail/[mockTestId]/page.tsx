import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getJson } from "@/app/[locale]/blogs/blogs.server";
import type { TMockTestDetail } from "@/hooks/global-data-fetching/useMockTestDetail";
import { pageMetadata, productPath, toDescription } from "@/lib/seo.server";
import PageComponent from "@/app/[locale]/mock-test-detail/[mockTestId]/components/PageComponent/PageComponent";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/mock-test-detail/[mockTestId]">): Promise<Metadata> {
  const { locale, mockTestId } = await params;
  const [t, test] = await Promise.all([
    getTranslations({ locale, namespace: "Seo" }),
    getJson<TMockTestDetail>(
      `mock-test-detail/${encodeURIComponent(mockTestId)}`,
    ),
  ]);
  const title = test?.title || t("mock_test_fallback_title");
  return pageMetadata({
    locale,
    pathFor: (l) => productPath(l, "mock-test", mockTestId),
    title,
    description:
      toDescription(test?.description) || t("mock_test_description", { title }),
    image: test?.imageUrl,
  });
}

const page = () => {
  return <PageComponent />;
};

export default page;
