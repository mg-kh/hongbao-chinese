"use client";

import MobileBottomNav from "@/components/Navbar/MobileBottomNav/MobileBottomNav";
import { publicBottomNavItems } from "@/components/Navbar/MobileBottomNav/publicNavItems";
import { Link } from "@/i18n/navigation";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Container, Text } from "@mantine/core";
import {
  ArrowClockwiseIcon,
  FilmReelIcon,
  FireIcon,
  PlayIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import CategoryBar from "@/app/[locale]/reels/components/ReelsHome/components/CategoryBar/CategoryBar";
import CenterMessage from "@/app/[locale]/reels/components/ReelsPage/components/CenterMessage/CenterMessage";
import FeaturedSeries from "@/app/[locale]/reels/components/ReelsHome/components/FeaturedSeries/FeaturedSeries";
import SeriesCard from "@/app/[locale]/reels/components/ReelsHome/components/SeriesCard/SeriesCard";
import SeriesGridSkeleton from "@/app/[locale]/reels/components/ReelsHome/components/SeriesGridSkeleton/SeriesGridSkeleton";
import TrendingRow from "@/app/[locale]/reels/components/ReelsHome/components/TrendingRow/TrendingRow";
import useContainer from "@/app/[locale]/reels/components/ReelsHome/useContainer";

/** `/reels` landing: a featured series, genre tabs, a ranking and every series. */
const ReelsHome = () => {
  const t = useTranslations("Reels");
  const {
    categories,
    categoryId,
    categoryName,
    series,
    trending,
    featured,
    isLoading,
    isError,
    refetch,
    selectCategory,
  } = useContainer();

  const sectionTitle =
    "m-0 flex items-center gap-2 text-lg font-extrabold text-[#2a1416] sm:text-xl dark:text-[#ece4da]";

  return (
    <ClientLayout size={"100%"} p={0} hideFooterOnMobile>
      {/* hero: heading and a way straight into the feed, beside the spotlight */}
      <header className="hb-article-hero relative! overflow-hidden!">
        <div className="hb-grain pointer-events-none! absolute! inset-0!" />
        <Container size={"lg"} px={{ base: 16, sm: 24 }} className="relative!">
          <div className="grid items-center gap-8 pb-8 pt-6 sm:pt-10 md:pb-12 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-hongbao-red-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-hongbao-red-600 dark:text-night-red">
                <FilmReelIcon size={14} weight="fill" />
                {t("eyebrow")}
              </span>
              <Text
                component="h1"
                fw={700}
                className="mt-4! text-[2.25rem]! leading-[1.08]! tracking-[-0.015em]! text-balance! text-[#2a1416]! sm:text-5xl! dark:text-[#ece4da]!"
              >
                {t("page_title")}
              </Text>
              <Text className="mt-4! max-w-[480px]! text-base! leading-relaxed! text-pretty! text-gray-600!">
                {t("page_subtitle")}
              </Text>
              <Link
                href={{ pathname: "/reels", query: { view: "feed" } }}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-hongbao-red-500 px-5 py-3 text-sm font-bold text-white no-underline shadow-[0_14px_28px_-14px_rgba(217,30,38,0.9)] transition-colors hover:bg-hongbao-red-600"
              >
                <PlayIcon size={16} weight="fill" />
                {t("start_watching")}
              </Link>
            </div>
            {featured && !categoryId && <FeaturedSeries series={featured} />}
          </div>
        </Container>
      </header>

      <Container
        size={"lg"}
        px={{ base: 16, sm: 24 }}
        className="flex! flex-col! gap-8! pb-12! pt-6! md:gap-10!"
      >
        {/* genre tabs */}
        <CategoryBar
          categories={categories}
          categoryId={categoryId}
          onSelect={selectCategory}
        />

        {isError ? (
          <CenterMessage title={t("error")}>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-hongbao-red-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-hongbao-red-600"
            >
              <ArrowClockwiseIcon size={16} weight="bold" />
              {t("retry")}
            </button>
          </CenterMessage>
        ) : isLoading ? (
          <SeriesGridSkeleton />
        ) : series.length === 0 ? (
          <div className="py-16">
            <CenterMessage title={t("empty_title")} body={t("empty_body")} />
          </div>
        ) : (
          <>
            {trending.length > 0 && !categoryId && (
              <section className="flex flex-col gap-4">
                <h2 className={sectionTitle}>
                  <FireIcon
                    size={22}
                    weight="fill"
                    className="text-hongbao-red-500"
                  />
                  {t("trending")}
                </h2>
                <TrendingRow series={trending} />
              </section>
            )}

            <section className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className={sectionTitle}>
                  <SquaresFourIcon
                    size={22}
                    weight="fill"
                    className="text-hongbao-red-500"
                  />
                  {categoryName ?? t("all_series")}
                </h2>
                <span className="text-sm font-semibold text-gray-500">
                  {t("series_count", { count: series.length })}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5">
                {series.map((s) => (
                  <SeriesCard key={s.id} series={s} />
                ))}
              </div>
            </section>
          </>
        )}
      </Container>

      <MobileBottomNav items={publicBottomNavItems} />
    </ClientLayout>
  );
};

export default ReelsHome;
