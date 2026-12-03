"use client";

import useApiQuery from "@/hooks/fetching/useApiQuery";
import { PUBLIC_BLOG_STALE_TIME } from "@/app/[locale]/blogs/blogs.data";
import { TBlog, TBlogCategory } from "@/types/blog.type";
import { useMemo, useState } from "react";

export const ALL_CATEGORIES = "All";

const useContainer = () => {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string>(ALL_CATEGORIES);

  // The whole published list is small, so search/category filter client-side
  // for instant feedback instead of refetching per keystroke.
  const { data: blogs, isLoading } = useApiQuery<{ data: TBlog[] }, TBlog[]>({
    url: "blogs",
    key: "public_blogs",
    select: (data) => data?.data,
    staleTime: PUBLIC_BLOG_STALE_TIME,
  });

  // Topics come from the posts themselves (every post carries its category),
  // so only categories with a published post show up - no extra request.
  const categories = useMemo<TBlogCategory[]>(() => {
    const byId = new Map<string, TBlogCategory>();
    for (const b of blogs ?? []) {
      if (!byId.has(b.category.id)) byId.set(b.category.id, b.category);
    }
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [blogs]);

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();

    return (blogs ?? []).filter((b) => {
      const matchesCategory =
        categoryId === ALL_CATEGORIES || b.categoryId === categoryId;
      const matchesSearch =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.excerpt.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [blogs, search, categoryId]);

  // Lead with the newest post only on the unfiltered view; once the reader
  // searches or picks a topic, every match goes into the plain grid.
  const isFiltering = !!search.trim() || categoryId !== ALL_CATEGORIES;
  const featured = !isFiltering ? (results[0] ?? null) : null;
  const rest = featured ? results.slice(1) : results;

  return {
    search,
    setSearch,
    categoryId,
    setCategoryId,
    categories,
    featured,
    rest,
    total: results.length,
    isLoading,
  };
};

export default useContainer;
