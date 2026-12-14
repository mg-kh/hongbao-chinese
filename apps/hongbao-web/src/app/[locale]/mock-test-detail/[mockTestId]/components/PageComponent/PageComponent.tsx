"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import DetailPurchaseCard from "@/components/DetailPurchaseCard/DetailPurchaseCard";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import MobilePurchaseBar from "@/components/MobilePurchaseBar/MobilePurchaseBar";
import { Link } from "@/i18n/navigation";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Anchor, Image, Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import MockTestHero from "@/app/[locale]/mock-test-detail/[mockTestId]/components/PageComponent/components/MockTestHero/MockTestHero";
import QuizCard from "@/app/[locale]/mock-test-detail/[mockTestId]/components/PageComponent/components/QuizCard/QuizCard";
import useContainer from "@/app/[locale]/mock-test-detail/[mockTestId]/components/PageComponent/useContainer";

const PageComponent = () => {
  const t = useTranslations("MockTestDetail.PageComponent");
  const {
    mockTestDetail,
    isLoading,
    inCart,
    includedItems,
    handleBuyNow,
    handleToggleCart,
  } = useContainer();

  if (isLoading) {
    return (
      <ClientLayout>
        <LoaderComponent wrapperClass="absolute -translate-y-1/2! top-1/2! -translate-x-1/2 left-1/2" />
      </ClientLayout>
    );
  }

  if (!mockTestDetail) {
    return (
      <ClientLayout>
        <div className="flex! flex-col! items-center! gap-3! py-24! text-center!">
          <Text fw={700} size="lg">
            {t("not_found")}
          </Text>
          <Anchor component={Link} href="/shop?type=mock-test" size="sm">
            {t("back_to_shop")}
          </Anchor>
        </div>
      </ClientLayout>
    );
  }

  const price = mockTestDetail.price ?? 0;
  const perTime = mockTestDetail.perTime || 1;
  const isFree = !mockTestDetail.price;

  return (
    <ClientLayout>
      <div className="flex! flex-col! gap-6! py-5! md:py-8!">
        <CustomBreadCrumb
          links={[
            { label: t("home"), href: "/", isActive: true },
            { label: t("shop"), href: "/shop?type=mock-test", isActive: true },
            { label: mockTestDetail.title, href: "", isActive: false },
          ]}
        />

        {/* Same two-column layout as the course detail page. */}
        <div className="grid! grid-cols-1! gap-6! lg:grid-cols-[minmax(0,1fr)_380px]! lg:gap-8!">
          <div className="lg:col-start-1! lg:row-start-1!">
            <MockTestHero
              title={mockTestDetail.title}
              paperCount={mockTestDetail.quizzes.length}
              questionCount={mockTestDetail.questionCount}
            />
          </div>

          <aside className="lg:sticky! lg:top-24! lg:col-start-2! lg:row-span-3! lg:row-start-1! lg:self-start!">
            <DetailPurchaseCard
              media={
                mockTestDetail.imageUrl ? (
                  <Image
                    src={mockTestDetail.imageUrl}
                    alt={mockTestDetail.title}
                    fit="cover"
                    className="aspect-video! w-full! rounded-[18px]!"
                  />
                ) : undefined
              }
              price={price}
              perTime={perTime}
              isFree={isFree}
              promotion={mockTestDetail.promotion}
              includedItems={includedItems}
              inCart={inCart}
              onBuyNow={handleBuyNow}
              onToggleCart={handleToggleCart}
            />
          </aside>

          {mockTestDetail.description && (
            <section className="flex! flex-col! gap-3! lg:col-start-1!">
              <Text component="h2" fw={800} className="text-xl! sm:text-2xl!">
                {t("about_test")}
              </Text>
              <Text
                c="gray.7"
                className="whitespace-pre-line! leading-relaxed!"
              >
                {mockTestDetail.description}
              </Text>
            </section>
          )}

          <section className="flex! flex-col! gap-4! lg:col-start-1!">
            <Text component="h2" fw={800} className="text-xl! sm:text-2xl!">
              {t("included_papers")}{" "}
              <Text span inherit c="gray.6" fw={600}>
                ({mockTestDetail.quizzes.length})
              </Text>
            </Text>
            {mockTestDetail.quizzes.length > 0 ? (
              <div className="grid! grid-cols-1! gap-3! sm:grid-cols-2! md:grid-cols-3!">
                {mockTestDetail.quizzes.map((quiz, index) => (
                  <QuizCard key={quiz.id} quiz={quiz} index={index} />
                ))}
              </div>
            ) : (
              <Text size="sm" c="gray.6">
                {t("outline_coming_soon")}
              </Text>
            )}
          </section>
        </div>

        <MobilePurchaseBar
          price={price}
          perTime={perTime}
          isFree={isFree}
          promotion={mockTestDetail.promotion}
          onBuyNow={handleBuyNow}
        />
      </div>
    </ClientLayout>
  );
};

export default PageComponent;
