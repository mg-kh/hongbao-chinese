import usePublicHowItWorksVideos from "@/hooks/global-data-fetching/usePublicHowItWorksVideos";
import type { MediaPlayerInstance } from "@vidstack/react";
import type { EmblaCarouselType, EmblaEventType } from "embla-carousel";
import { useCallback, useRef, useState } from "react";

// How small and faded a slide gets as it moves away from the center.
const MIN_SCALE = 0.82;
const MIN_OPACITY = 0.5;

/**
 * 1 / the scroll progress between two neighbouring snaps, so a slide is at
 * full size in the center and at MIN_SCALE one step away. Snaps sit at
 * 0..1 without loop (n - 1 gaps) and wrap around with loop (n gaps).
 */
const getTweenFactor = (api: EmblaCarouselType) => {
  const snaps = api.scrollSnapList().length;
  return api.internalEngine().options.loop ? snaps : Math.max(snaps - 1, 1);
};

const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

/**
 * Scales and fades every slide by its distance from the center, on each
 * scroll frame, so the focus change animates with the drag instead of
 * snapping. Adapted from embla's "tween scale" example.
 */
const tweenSlides = (
  api: EmblaCarouselType,
  tweenFactor: number,
  eventName?: EmblaEventType,
) => {
  const engine = api.internalEngine();
  const scrollProgress = api.scrollProgress();
  const slidesInView = api.slidesInView();
  const isScrollEvent = eventName === "scroll";
  const slideNodes = api.slideNodes();

  api.scrollSnapList().forEach((scrollSnap, snapIndex) => {
    let diffToTarget = scrollSnap - scrollProgress;

    engine.slideRegistry[snapIndex].forEach((slideIndex) => {
      if (isScrollEvent && !slidesInView.includes(slideIndex)) return;

      // With loop on, a slide moved to the other end needs its distance
      // measured across the wrap.
      if (engine.options.loop) {
        engine.slideLooper.loopPoints.forEach((loopItem) => {
          const target = loopItem.target();
          if (slideIndex === loopItem.index && target !== 0) {
            const sign = Math.sign(target);
            if (sign === -1) diffToTarget = scrollSnap - (1 + scrollProgress);
            if (sign === 1) diffToTarget = scrollSnap + (1 - scrollProgress);
          }
        });
      }

      const progress = clamp(1 - Math.abs(diffToTarget * tweenFactor), 0, 1);
      const node = slideNodes[slideIndex]?.querySelector<HTMLElement>(
        "[data-tween]",
      );
      if (!node) return;
      node.style.transform = `scale(${MIN_SCALE + (1 - MIN_SCALE) * progress})`;
      node.style.opacity = String(MIN_OPACITY + (1 - MIN_OPACITY) * progress);
    });
  });
};

const useContainer = () => {
  const { videos, isLoading } = usePublicHowItWorksVideos({ homePage: true });
  const [activeIndex, setActiveIndex] = useState(0);
  const emblaRef = useRef<EmblaCarouselType | null>(null);
  const playersRef = useRef<Map<string, MediaPlayerInstance>>(new Map());

  // Clamp in case a refetch drops videos while a later slide is in focus.
  const safeIndex = Math.min(activeIndex, Math.max(videos.length - 1, 0));
  const activeVideo = videos[safeIndex];
  // embla needs a few slides to fill both sides of a looping track
  const loop = videos.length > 2;
  const canScrollPrev = loop || safeIndex > 0;
  const canScrollNext = loop || safeIndex < videos.length - 1;

  const getEmblaApi = useCallback((api: EmblaCarouselType) => {
    emblaRef.current = api;

    let tweenFactor = getTweenFactor(api);
    const tween = (_: EmblaCarouselType, eventName?: EmblaEventType) =>
      tweenSlides(api, tweenFactor, eventName);

    tween(api);
    api
      .on("reInit", () => {
        tweenFactor = getTweenFactor(api);
        tween(api);
      })
      .on("scroll", tween)
      .on("slideFocus", tween);
  }, []);

  // Moving focus away from a video pauses it, so only the focused one plays.
  const onSlideChange = useCallback((index: number) => {
    setActiveIndex(index);
    playersRef.current.forEach((player) => {
      if (!player.paused) player.pause();
    });
  }, []);

  const scrollTo = useCallback((index: number) => {
    emblaRef.current?.scrollTo(index);
  }, []);

  const scrollPrev = useCallback(() => emblaRef.current?.scrollPrev(), []);
  const scrollNext = useCallback(() => emblaRef.current?.scrollNext(), []);

  // One stable ref callback per video. A fresh callback on every render
  // makes React detach and re-attach the player each time.
  const refCallbacksRef = useRef(
    new Map<string, (player: MediaPlayerInstance | null) => void>(),
  );
  const registerPlayer = useCallback((id: string) => {
    let callback = refCallbacksRef.current.get(id);
    if (!callback) {
      callback = (player) => {
        if (player) playersRef.current.set(id, player);
        else playersRef.current.delete(id);
      };
      refCallbacksRef.current.set(id, callback);
    }
    return callback;
  }, []);

  return {
    videos,
    isLoading,
    activeIndex: safeIndex,
    activeVideo,
    loop,
    canScrollPrev,
    canScrollNext,
    getEmblaApi,
    onSlideChange,
    scrollTo,
    scrollPrev,
    scrollNext,
    registerPlayer,
  };
};

export default useContainer;
