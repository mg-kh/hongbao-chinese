"use client";

import useApiQuery from "@/hooks/fetching/useApiQuery";
import useBaseRequest from "@/hooks/fetching/useBaseRequest";
import { useRouter } from "@/i18n/navigation";
import {
  TReelCategory,
  TReelFeedEpisode,
  TReelFeedPage,
} from "@/types/reel.type";
import { showErrorNoti, showSuccessNoti } from "@/utils/notifications-helper";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const STALE_TIME = 5 * 60 * 1000;
/** Load the next page when this many unseen videos are left. */
const PREFETCH_REMAINING = 3;
/** Seconds watched before a play counts as a view. */
const VIEW_AFTER_SECONDS = 2;

type TQuery = {
  reel?: string;
  ep?: string;
  category?: string;
  view?: "feed";
};

const useContainer = () => {
  const t = useTranslations("Reels");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { request } = useBaseRequest();

  // The URL is the source of truth, so a shared link opens the same video.
  const reelId = searchParams.get("reel") ?? undefined;
  const startEpisodeId = searchParams.get("ep") ?? undefined;
  const categoryId = searchParams.get("category") ?? undefined;

  const setQuery = useCallback(
    (next: TQuery) => {
      const query = Object.fromEntries(
        Object.entries(next).filter(([, v]) => !!v),
      ) as Record<string, string>;
      router.replace({ pathname: "/reels", query }, { scroll: false });
    },
    [router],
  );

  const { data: categories = [] } = useApiQuery<
    { data: TReelCategory[] },
    TReelCategory[]
  >({
    url: "reels/categories",
    isPublic: true,
    key: ["public_reels", "categories"],
    select: (res) => res?.data,
    staleTime: STALE_TIME,
  });

  // A series plays on its own, so the category filter only applies outside it.
  const feedParams = useMemo(
    () =>
      Object.fromEntries(
        Object.entries({
          reelId,
          episodeId: startEpisodeId,
          categoryId: reelId ? undefined : categoryId,
        }).filter(([, v]) => !!v),
      ),
    [reelId, startEpisodeId, categoryId],
  );

  const feed = useInfiniteQuery({
    queryKey: ["public_reels", "feed", feedParams],
    queryFn: ({ pageParam }) =>
      request<{ data: TReelFeedPage }>({
        url: "reels/feed",
        isPublic: true,
        params: { ...feedParams, ...(pageParam && { cursor: pageParam }) },
      }).then((res) => res.data),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
    staleTime: STALE_TIME,
  });
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = feed;

  const episodes = useMemo<TReelFeedEpisode[]>(
    () => feed.data?.pages.flatMap((p) => p.items) ?? [],
    [feed.data],
  );

  // ---------- scrolling ----------
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Every slide is exactly one scroller tall, so the index is a division.
  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || !el.clientHeight) return;
    const index = Math.round(el.scrollTop / el.clientHeight);
    if (index !== activeIndex) setActiveIndex(index);
  };

  const goTo = useCallback((index: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ top: index * el.clientHeight, behavior: "smooth" });
  }, []);

  // A new feed (category, series or start episode) starts from the top.
  const feedKey = JSON.stringify(feedParams);
  const [prevFeedKey, setPrevFeedKey] = useState(feedKey);
  if (prevFeedKey !== feedKey) {
    setPrevFeedKey(feedKey);
    setActiveIndex(0);
  }
  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: 0 });
  }, [feedKey]);

  useEffect(() => {
    if (
      hasNextPage &&
      !isFetchingNextPage &&
      activeIndex >= episodes.length - PREFETCH_REMAINING
    ) {
      fetchNextPage();
    }
  }, [
    activeIndex,
    episodes.length,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  ]);

  // ---------- sound ----------
  // Browsers only autoplay muted video; once the viewer unmutes, it stays
  // on for every following video.
  const [muted, setMuted] = useState(true);
  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  // ---------- keyboard ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, [role=dialog]")) return;
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        goTo(Math.min(activeIndex + 1, episodes.length - 1));
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        goTo(Math.max(activeIndex - 1, 0));
      } else if (e.key === "m") {
        toggleMute();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, episodes.length, goTo, toggleMute]);

  // ---------- views ----------
  const viewed = useRef(new Set<string>());
  const handleProgress = useCallback(
    (episodeId: string, seconds: number) => {
      if (seconds < VIEW_AFTER_SECONDS || viewed.current.has(episodeId)) return;
      viewed.current.add(episodeId);
      request({
        url: `reels/episodes/${episodeId}/view`,
        isPublic: true,
        method: "POST",
      }).catch(() => viewed.current.delete(episodeId));
    },
    [request],
  );

  // ---------- series ----------
  // In a series the next episode follows on its own; the general feed loops.
  const handleEnded = useCallback(() => {
    if (activeIndex < episodes.length - 1) goTo(activeIndex + 1);
  }, [activeIndex, episodes.length, goTo]);

  const [sheetReelId, setSheetReelId] = useState<string | null>(null);

  // Stable, so memoised slides don't re-render on every swipe.
  const openEpisodes = useCallback(
    (episode: TReelFeedEpisode) => setSheetReelId(episode.season.reel.id),
    [],
  );
  /** Plays the series, or lists its episodes when it is already playing. */
  const watchSeries = useCallback(
    (episode: TReelFeedEpisode) => {
      if (reelId) setSheetReelId(reelId);
      else setQuery({ reel: episode.season.reel.id, ep: episode.id });
    },
    [reelId, setQuery],
  );

  const playEpisode = (seriesId: string, episodeId: string) => {
    setSheetReelId(null);
    // Already on screen: scroll to it instead of reloading the feed.
    const index =
      reelId === seriesId ? episodes.findIndex((e) => e.id === episodeId) : -1;
    if (index >= 0) goTo(index);
    else setQuery({ reel: seriesId, ep: episodeId });
  };

  // Leaving a series returns to the reels home.
  const exitSeries = () => setQuery({});
  const selectCategory = (id?: string) =>
    setQuery({ view: "feed", category: id });

  // ---------- share ----------
  const share = useCallback(
    async (episode: TReelFeedEpisode) => {
      const url = `${window.location.origin}${window.location.pathname.replace(
        /\/reels.*$/,
        "/reels",
      )}?reel=${episode.season.reel.id}&ep=${episode.id}`;
      const title = `${episode.season.reel.title} · ${episode.title}`;
      try {
        if (navigator.share) {
          await navigator.share({ title, url });
          return;
        }
        await navigator.clipboard.writeText(url);
        showSuccessNoti(t("link_copied"));
      } catch (e) {
        // Closing the share sheet is not an error.
        if ((e as DOMException)?.name !== "AbortError") showErrorNoti();
      }
    },
    [t],
  );

  const seriesTitle = reelId
    ? episodes.find((e) => e.season.reel.id === reelId)?.season.reel.title
    : undefined;

  return {
    reelId,
    seriesTitle,
    categoryId,
    categories,
    episodes,
    isLoading: feed.isLoading,
    isError: feed.isError,
    refetch: feed.refetch,
    hasNextPage: !!hasNextPage,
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
    openEpisodes,
    closeSheet: () => setSheetReelId(null),
    watchSeries,
    playEpisode,
    exitSeries,
    selectCategory,
    share,
  };
};

export default useContainer;
