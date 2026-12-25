type AnalyticsParams = Record<string, string | number | boolean | undefined>;

/** Every custom event name in one place, so GA reports stay consistent. */
export type AnalyticsEvent =
  | "hero_cta_click" // { cta: "lessons" | "how_it_works" }
  | "tools_preview_tab_select" // { tab: "stroke-style" | "lesson" }
  | "game_card_click" // { game: "word_defense" | "word_mole" | "word_shooter" }
  | "feature_nav_click" // { feature: "memo_space" | "flash_map", source }
  | "global_search_select"; // { type: "course" | "mock-test" | "flashcard" | "blog" | "link" }

declare global {
  interface Window {
    gtag?: (
      command: string,
      eventName: string,
      params?: AnalyticsParams,
    ) => void;
  }
}

/**
 * Send a custom GA4 event. Safe to call anywhere on the client:
 * no-ops during SSR, when GA isn't configured, or when it's blocked.
 */
export const trackEvent = (
  eventName: AnalyticsEvent,
  params?: AnalyticsParams,
) => {
  if (typeof window === "undefined") return;
  if (!window.gtag) return;

  window.gtag("event", eventName, params);
};
