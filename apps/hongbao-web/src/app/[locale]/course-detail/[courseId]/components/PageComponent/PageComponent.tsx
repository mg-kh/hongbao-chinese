"use client";

import CourseCurriculum from "@/app/[locale]/course-detail/[courseId]/components/CourseCurriculum/CourseCurriculum";
import CourseHero from "@/app/[locale]/course-detail/[courseId]/components/CourseHero/CourseHero";
import MobilePurchaseBar from "@/components/MobilePurchaseBar/MobilePurchaseBar";
import PurchaseCard from "@/app/[locale]/course-detail/[courseId]/components/PurchaseCard/PurchaseCard";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import RichTextContent from "@/components/RichTextContent/RichTextContent";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import useContainer from "@/app/[locale]/course-detail/[courseId]/components/PageComponent/useContainer";

const PageComponent = () => {
  const t = useTranslations("CourseDetail.PageComponent");
  const {
    courseDetail,
    isFetching,
    inCart,
    totalQuizCount,
    handleBuyNow,
    handleToggleCart,
  } = useContainer();

  return (
    <ClientLayout>
      {isFetching ? (
        <LoaderComponent wrapperClass="absolute -translate-y-1/2! top-1/2! -translate-x-1/2 left-1/2" />
      ) : (
        <div className="flex! flex-col! gap-6! py-5! md:py-8!">
          <CustomBreadCrumb
            links={[
              { label: t("home"), href: "/", isActive: true },
              { label: t("shop"), href: "/shop?type=course", isActive: true },
              {
                label: courseDetail?.title || "",
                href: "",
                isActive: false,
              },
            ]}
          />

          {/*
            Two-column course layout: content on the left, a purchase card on
            the right that stays pinned while the content scrolls. On mobile
            everything stacks with the card right under the hero.
          */}
          <div className="grid! grid-cols-1! gap-6! lg:grid-cols-[minmax(0,1fr)_380px]! lg:gap-8!">
            <div className="lg:col-start-1! lg:row-start-1!">
              <CourseHero
                title={courseDetail?.title}
                level={courseDetail?.level}
                previewVideo={courseDetail?.videos?.[0]}
                moduleCount={courseDetail?.lessonCount || 0}
                videoCount={courseDetail?.videoCount || 0}
                quizCount={totalQuizCount}
              />
            </div>

            <aside className="lg:sticky! lg:top-24! lg:col-start-2! lg:row-span-3! lg:row-start-1! lg:self-start!">
              <PurchaseCard
                courseDetail={courseDetail}
                inCart={inCart}
                onBuyNow={handleBuyNow}
                onToggleCart={handleToggleCart}
              />
            </aside>

            {courseDetail?.description && (
              <section className="flex! flex-col! gap-3! lg:col-start-1!">
                <Text component="h2" fw={800} className="text-xl! sm:text-2xl!">
                  {t("about_course")}
                </Text>
                <RichTextContent
                  html={courseDetail.description}
                  className="rte-content"
                />
              </section>
            )}

            <div className="lg:col-start-1!">
              <CourseCurriculum
                lessons={courseDetail?.lessons ?? []}
                quizzes={courseDetail?.quizzes ?? []}
              />
            </div>
          </div>

          <MobilePurchaseBar
            price={courseDetail?.price || 0}
            perTime={courseDetail?.perTime || 2}
            isFree={courseDetail?.isFree || false}
            promotion={courseDetail?.promotion}
            onBuyNow={handleBuyNow}
          />
        </div>
      )}
    </ClientLayout>
  );
};

export default PageComponent;
