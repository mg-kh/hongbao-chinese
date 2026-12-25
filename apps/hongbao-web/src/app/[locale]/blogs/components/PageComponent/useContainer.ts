"use client";

import useApiQuery from "@/hooks/fetching/useApiQuery";
import useBlogBookmarks from "@/hooks/useBlogBookmarks";
import { PUBLIC_BLOG_STALE_TIME } from "@/app/[locale]/blogs/blogs.data";
import { TBlog, TBlogCategory, TBlogSubCategory } from "@/types/blog.type";
import { useDeferredValue, useMemo, useState } from "react";

export const ALL_CATEGORIES = "All";
/** Topic-bar entry that shows the reader's bookmarked posts. */
export const SAVED = "__saved__";

const useContainer = () => {
  const [search, setSearch] = useState("");
  // The input updates right away; the grid re-filters at low priority, so
  // typing stays responsive however many cards are on screen.
  const deferredSearch = useDeferredValue(search);
  const [categoryId, setCategoryIdState] = useState<string>(ALL_CATEGORIES);
  const [subCategoryId, setSubCategoryId] = useState<string>(ALL_CATEGORIES);

  // Sub-categories belong to one category, so switching topic resets it.
  const setCategoryId = (id: string) => {
    setCategoryIdState(id);
    setSubCategoryId(ALL_CATEGORIES);
  };

  // The whole published list is small, so search/category filter client-side
  // for instant feedback instead of refetching per keystroke.
  const { data: blogs, isLoading: isBlogsLoading } = useApiQuery<
    { data: TBlog[] },
    TBlog[]
  >({
    url: "blogs",
    isPublic: true,
    key: "public_blogs",
    select: (data) => data?.data,
    staleTime: PUBLIC_BLOG_STALE_TIME,
  });

  const { bookmarks, isLoading: isBookmarksLoading } = useBlogBookmarks();
  const isSaved = categoryId === SAVED;
  const isLoading = isSaved ? isBookmarksLoading : isBlogsLoading;

  // Topics come from the posts themselves (every post carries its category),
  // so only categories with a published post show up - no extra request.
  const categories = useMemo<TBlogCategory[]>(() => {
    const byId = new Map<string, TBlogCategory>();
    for (const b of blogs ?? []) {
      if (!byId.has(b.category.id)) byId.set(b.category.id, b.category);
    }
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [blogs]);

  // Same idea one level down: the selected category's sub-categories that
  // have at least one published post. Empty on "All".
  const subCategories = useMemo<TBlogSubCategory[]>(() => {
    if (categoryId === ALL_CATEGORIES || isSaved) return [];
    const byId = new Map<string, TBlogSubCategory>();
    for (const b of blogs ?? []) {
      if (b.categoryId === categoryId && b.subCategory) {
        byId.set(b.subCategory.id, b.subCategory);
      }
    }
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [blogs, categoryId, isSaved]);

  const results = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    // Saved: the bookmarks in the order they were saved, newest first.
    const source = isSaved ? bookmarks : (blogs ?? []);

    return source.filter((b) => {
      const matchesCategory =
        isSaved || categoryId === ALL_CATEGORIES || b.categoryId === categoryId;
      const matchesSubCategory =
        subCategoryId === ALL_CATEGORIES || b.subCategoryId === subCategoryId;
      const matchesSearch =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.excerpt.toLowerCase().includes(q);

      return matchesCategory && matchesSubCategory && matchesSearch;
    });
  }, [blogs, bookmarks, isSaved, deferredSearch, categoryId, subCategoryId]);

  const subCategoryOptions = useMemo(
    () => subCategories.map((s) => ({ value: s.id, label: s.name })),
    [subCategories],
  );

  // Lead with the newest post only on the unfiltered view; once the reader
  // searches or picks a topic, every match goes into the plain grid.
  const isFiltering = !!deferredSearch.trim() || categoryId !== ALL_CATEGORIES;
  const featured = !isFiltering ? (results[0] ?? null) : null;
  const rest = featured ? results.slice(1) : results;

  return {
    search,
    setSearch,
    categoryId,
    setCategoryId,
    categories,
    subCategoryId,
    setSubCategoryId,
    subCategoryOptions,
    featured,
    rest,
    total: results.length,
    isSaved,
    savedCount: bookmarks.length,
    isLoading,
  };
};

export default useContainer;
