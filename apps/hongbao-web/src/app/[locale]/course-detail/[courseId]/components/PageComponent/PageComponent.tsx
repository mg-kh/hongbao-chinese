"use client";

import CourseCurriculum from "@/app/[locale]/course-detail/[courseId]/components/CourseCurriculum/CourseCurriculum";
import CourseHero from "@/app/[locale]/course-detail/[courseId]/components/CourseHero/CourseHero";
import SubscribeBar from "@/components/Subscription/SubscribeBar/SubscribeBar";
import SubscribeCard from "@/components/Subscription/SubscribeCard/SubscribeCard";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import RichTextContent from "@/components/RichTextContent/RichTextContent";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Image, Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import useContainer from "@/app/[locale]/course-detail/[courseId]/components/PageComponent/useContainer";

const PageComponent = () => {
  const t = useTranslations("CourseDetail.PageComponent");
  const { courseDetail, isFetching, totalQuizCount } = useContainer();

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
            Two-column course layout: content on the left, a subscribe card on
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
              {courseDetail && (
                <SubscribeCard
                  type="course"
                  contentId={courseDetail.id}
                  isFree={courseDetail.isFree}
                  media={
                    courseDetail.imageUrl ? (
                      <Image
                        src={courseDetail.imageUrl}
                        alt={courseDetail.title}
                        fit="cover"
                        className="aspect-video! w-full! rounded-[18px]!"
                      />
                    ) : undefined
                  }
                  includedItems={courseDetail.includedAssets ?? []}
                />
              )}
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

          {courseDetail && (
            <SubscribeBar
              type="course"
              contentId={courseDetail.id}
              isFree={courseDetail.isFree}
            />
          )}
        </div>
      )}
    </ClientLayout>
  );
};

export default PageComponent;
