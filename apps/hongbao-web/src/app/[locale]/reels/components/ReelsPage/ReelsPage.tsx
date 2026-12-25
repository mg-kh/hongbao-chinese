"use client";

import MobileBottomNav from "@/components/Navbar/MobileBottomNav/MobileBottomNav";
import { publicBottomNavItems } from "@/components/Navbar/MobileBottomNav/publicNavItems";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Container, Loader } from "@mantine/core";
import {
  ArrowClockwiseIcon,
  CaretDownIcon,
  CaretUpIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import ReelSkeleton from "@/app/[locale]/reels/components/ReelsPage/components/ReelSkeleton/ReelSkeleton";
import CenterMessage from "@/app/[locale]/reels/components/ReelsPage/components/CenterMessage/CenterMessage";
import ReelsTopBar from "@/app/[locale]/reels/components/ReelsPage/components/ReelsTopBar/ReelsTopBar";
import EpisodesSheet from "@/app/[locale]/reels/components/EpisodesSheet/EpisodesSheet";
import ReelSlide from "@/app/[locale]/reels/components/ReelSlide/ReelSlide";
import useContainer from "@/app/[locale]/reels/components/ReelsPage/useContainer";

/** Videos either side of the active one that get their source attached. */
const LOAD_AHEAD = 1;

const navButtonClass =
  "flex h-11 w-11 items-center justify-center rounded-full bg-white text-hongbao-red-600 shadow-[0_10px_24px_-14px_rgba(140,21,21,0.55)] ring-1 ring-hongbao-red-100 transition-all duration-200 hover:-translate-y-0.5 hover:bg-hongbao-red-50 disabled:pointer-events-none disabled:opacity-40 dark:bg-surface dark:text-night-red dark:ring-white/10";

const primaryButtonClass =
  "mt-2 inline-flex items-center gap-2 rounded-full bg-hongbao-red-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_12px_24px_-14px_rgba(217,30,38,0.9)] transition-colors hover:bg-hongbao-red-600";

const ReelsPage = () => {
  const t = useTranslations("Reels");
  const {
    reelId,
    seriesTitle,
    categoryId,
    categories,
    episodes,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    scrollerRef,
    activeIndex,
    handleScroll,
    goTo,
    muted,
    toggleMute,
    handleProgress,
    handleEnded,
    sheetReelId,
    openSheet,
    closeSheet,
    watchSeries,
    playEpisode,
    exitSeries,
    selectCategory,
    share,
  } = useContainer();
  const activeEpisode = episodes[activeIndex];
  const isEnd = !hasNextPage && episodes.length > 0;
  const lastIndex = episodes.length - (isEnd ? 0 : 1);

  return (
    <ClientLayout size={"100%"} p={0} hideFooterOnMobile>
      {/* fills the screen between the navbar (80px) and, below lg, the
          bottom nav, so exactly one video is in view */}
      <div className="hb-article-hero relative h-[calc(100dvh-80px-64px-env(safe-area-inset-bottom))] overflow-hidden lg:h-[calc(100dvh-80px)]">
        <div className="hb-grain pointer-events-none absolute inset-0" />

        <div className="relative flex h-full flex-col">
          {/* a series: breadcrumb top-left, as on the other pages */}
          {reelId && (
            <Container
              size={"lg"}
              px={{ base: 16, sm: 24 }}
              className="w-full! shrink-0! pt-2! lg:pt-3!"
            >
              <CustomBreadCrumb
                links={[
                  { label: t("reels"), href: "/reels", isActive: true },
                  { label: seriesTitle ?? "…", href: "", isActive: false },
                ]}
              />
            </Container>
          )}

          <div className="relative mx-auto flex min-h-0 w-full max-w-[1200px] flex-1 gap-6 lg:px-6">
            {/* balances the prev / next column so the player sits centred */}
            {episodes.length > 0 && (
              <div aria-hidden className="hidden w-11 shrink-0 lg:block" />
            )}

            <section className="relative flex h-full min-w-0 flex-1 flex-col">
              {!reelId && (
                <ReelsTopBar
                  categories={categories}
                  categoryId={categoryId}
                  onSelectCategory={selectCategory}
                  onBack={exitSeries}
                />
              )}

              {/* the feed: one full-height slide per video, snapping */}
              <div
                ref={scrollerRef}
                onScroll={handleScroll}
                className="min-h-0 w-full flex-1 snap-y snap-mandatory overflow-y-scroll overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {isLoading ? (
                  <ReelSkeleton />
                ) : isError ? (
                  <CenterMessage withMark title={t("error")}>
                    <button
                      type="button"
                      onClick={() => refetch()}
                      className={primaryButtonClass}
                    >
                      <ArrowClockwiseIcon size={16} weight="bold" />
                      {t("retry")}
                    </button>
                  </CenterMessage>
                ) : episodes.length === 0 ? (
                  <CenterMessage
                    withMark
                    title={t("empty_title")}
                    body={t("empty_body")}
                  />
                ) : (
                  <>
                    {episodes.map((episode, i) => (
                      <div key={episode.id} className="h-full w-full">
                        <ReelSlide
                          episode={episode}
                          isActive={i === activeIndex}
                          shouldLoad={Math.abs(i - activeIndex) <= LOAD_AHEAD}
                          inSeries={!!reelId}
                          muted={muted}
                          onToggleMute={toggleMute}
                          onProgress={handleProgress}
                          onEnded={handleEnded}
                          onOpenEpisodes={() =>
                            openSheet(episode.season.reel.id)
                          }
                          onWatchSeries={() =>
                            reelId ? openSheet(reelId) : watchSeries(episode)
                          }
                          onShare={() => share(episode)}
                        />
                      </div>
                    ))}
                    {isFetchingNextPage && (
                      <div className="flex h-24 items-center justify-center">
                        <Loader color="hongbao-red" size="sm" />
                      </div>
                    )}
                    {isEnd && (
                      <div className="h-full w-full snap-start">
                        <CenterMessage
                          title={
                            reelId
                              ? t("series_end_title")
                              : t("caught_up_title")
                          }
                          body={
                            reelId ? t("series_end_body") : t("caught_up_body")
                          }
                        >
                          <button
                            type="button"
                            onClick={() => (reelId ? exitSeries() : goTo(0))}
                            className={primaryButtonClass}
                          >
                            {reelId ? t("back_to_feed") : t("back_to_top")}
                          </button>
                        </CenterMessage>
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>

            {/* previous / next, for mouse and trackpad users */}
            {episodes.length > 0 && (
              <div className="hidden w-11 shrink-0 flex-col items-center justify-center gap-3 lg:flex">
                <button
                  type="button"
                  onClick={() => goTo(Math.max(activeIndex - 1, 0))}
                  disabled={activeIndex === 0}
                  aria-label={t("previous")}
                  className={navButtonClass}
                >
                  <CaretUpIcon size={20} weight="bold" />
                </button>
                {/* where you are in the feed */}
                <div
                  aria-hidden
                  className="flex flex-col items-center py-1 text-xs font-bold tabular-nums text-[#5c3a35] dark:text-gray-300"
                >
                  <span className="text-sm text-hongbao-red-600 dark:text-night-red">
                    {Math.min(activeIndex + 1, episodes.length)}
                  </span>
                  <span className="my-0.5 h-px w-4 bg-hongbao-red-200 dark:bg-white/20" />
                  <span>
                    {episodes.length}
                    {hasNextPage && "+"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => goTo(activeIndex + 1)}
                  disabled={activeIndex >= lastIndex}
                  aria-label={t("next")}
                  className={navButtonClass}
                >
                  <CaretDownIcon size={20} weight="bold" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <MobileBottomNav items={publicBottomNavItems} />

      {sheetReelId && (
        <EpisodesSheet
          reelId={sheetReelId}
          currentEpisodeId={activeEpisode?.id}
          onClose={closeSheet}
          onPlay={playEpisode}
        />
      )}
    </ClientLayout>
  );
};

export default ReelsPage;
