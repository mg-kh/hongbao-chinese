"use client";

import useApiQuery from "@/hooks/fetching/useApiQuery";
import useDisclosureAtom from "@/hooks/useDisclosureAtom";
import { useRouter } from "@/i18n/navigation";
import { trackEvent } from "@/lib/analytics";
import { GlobalSearchAtom } from "@/store/general.store";
import { useDebouncedValue, useHotkeys } from "@mantine/hooks";
import { keepPreviousData } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import type {
  TGlobalSearchRes,
  TSearchGroup,
  TSearchHit,
  TSearchItem,
  TSearchItemType,
} from "@/components/Navbar/Client/ClientNavbar/components/GlobalSearch/types/globalSearch.type";

/** Waits for a pause in typing; also keeps us under the API's 3 req/s limit. */
const DEBOUNCE_MS = 300;
const RESULTS_PER_GROUP = 5;

/** Shown before anything is typed. `title` is a `Navbar.GlobalSearch` key. */
const QUICK_LINKS: TSearchItem[] = [
  { key: "link-shop", type: "link", title: "shop", href: "/shop" },
  { key: "link-blogs", type: "link", title: "reading_blogs", href: "/blogs" },
  { key: "link-games", type: "link", title: "games", href: "/games" },
];

const toItems = <T extends TSearchHit>(
  hits: T[] | undefined,
  type: TSearchItemType,
  href: (hit: T) => string,
): TSearchItem[] =>
  (hits ?? []).map((hit) => ({
    key: `${type}-${hit.id}`,
    type,
    title: hit.title,
    subtitle: hit.description,
    imageUrl: hit.imageUrl,
    badge: hit.categoryName,
    href: href(hit),
  }));

/**
 * State for the navbar spotlight: open/close (shared atom + ⌘K / Ctrl+K),
 * debounced query against `search`, grouped results and keyboard selection.
 */
const useContainer = () => {
  const { opened, open, close } = useDisclosureAtom(GlobalSearchAtom);
  const router = useRouter();
  const [query, setQuery] = useState("");
  // The index is tied to the list it was picked in, so new results start
  // from the top again without a reset effect.
  const [active, setActive] = useState<{ list: unknown; index: number }>({
    list: null,
    index: 0,
  });
  const listRef = useRef<HTMLDivElement>(null);

  const trimmed = query.trim();
  const [debounced] = useDebouncedValue(trimmed, DEBOUNCE_MS);
  const hasQuery = debounced.length > 0;

  useHotkeys(
    [["mod+K", () => (opened ? close() : open())]],
    // Fire even while typing in another field, like macOS Spotlight.
    [],
  );

  const { data, isFetching, isError } = useApiQuery<
    { data: TGlobalSearchRes },
    TGlobalSearchRes
  >({
    url: "search",
    isPublic: true,
    params: { q: debounced, limit: RESULTS_PER_GROUP },
    enabled: opened && hasQuery,
    select: (res) => res.data,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });

  const groups = useMemo<TSearchGroup[]>(() => {
    if (!hasQuery) {
      return [{ key: "quick", labelKey: "quick_links", items: QUICK_LINKS }];
    }
    if (!data) return [];
    return (
      [
        {
          key: "courses",
          labelKey: "courses",
          items: toItems(data.courses, "course", (h) => `/course-detail/${h.id}`),
        },
        {
          key: "mock-tests",
          labelKey: "mock_tests",
          items: toItems(
            data.mockTests,
            "mock-test",
            (h) => `/mock-test-detail/${h.id}`,
          ),
        },
        {
          key: "flashcards",
          labelKey: "flashcards",
          items: toItems(
            data.flashcards,
            "flashcard",
            (h) => `/flashcard-detail/${h.id}`,
          ),
        },
        {
          key: "blogs",
          labelKey: "blogs",
          items: toItems(data.blogs, "blog", (h) => `/blogs/${h.slug}`),
        },
      ] satisfies TSearchGroup[]
    ).filter((g) => g.items.length > 0);
  }, [data, hasQuery]);

  const flatItems = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const activeIndex = active.list === flatItems ? active.index : 0;
  const setActiveIndex = (next: number | ((i: number) => number)) =>
    setActive({
      list: flatItems,
      index: typeof next === "function" ? next(activeIndex) : next,
    });

  // Keep the highlighted row visible while arrowing through a long list.
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const handleClose = () => {
    close();
    setQuery("");
  };

  const select = (item: TSearchItem | undefined) => {
    if (!item) return;
    trackEvent("global_search_select", { type: item.type });
    handleClose();
    router.push(item.href);
  };

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return; // IME (pinyin) candidate picking
    const count = flatItems.length;
    if (!count) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % count);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + count) % count);
    } else if (e.key === "Enter") {
      e.preventDefault();
      select(flatItems[activeIndex]);
    }
  };

  return {
    opened,
    handleClose,
    query,
    setQuery,
    debounced,
    hasQuery,
    // Spinner while typing ahead of the debounce or while the request runs.
    isLoading: trimmed.length > 0 && (trimmed !== debounced || isFetching),
    isError: hasQuery && isError,
    isEmpty: hasQuery && !!data && !isFetching && flatItems.length === 0,
    groups,
    activeIndex,
    setActiveIndex,
    select,
    onInputKeyDown,
    listRef,
  };
};

export default useContainer;
