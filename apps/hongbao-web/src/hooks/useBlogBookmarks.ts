"use client";

import {
  clearLocalBookmarks,
  deleteLocalBookmark,
  getLocalBookmarks,
  putLocalBookmark,
} from "@/app/[locale]/blogs/utils/blogBookmarkDb";
import useBaseRequest from "@/hooks/fetching/useBaseRequest";
import { TBlog, TBookmarkedBlog } from "@/types/blog.type";
import { showErrorNoti } from "@/utils/notifications-helper";
import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useCallback, useMemo } from "react";

export const BLOG_BOOKMARKS_KEY = "blog_bookmarks";

type TListRes = { data: TBookmarkedBlog[] };
type TToggleVars = { blog: TBlog; bookmarked: boolean };

/**
 * Saved blog posts. Signed-in readers keep them in their account (API);
 * guests keep them in IndexedDB. The first account load after sign-in merges
 * any guest bookmarks into the account, then clears the browser copy.
 *
 * Every caller shares one React Query cache entry, so a toggle on one card
 * updates every button and the "Saved" list at once.
 */
const useBlogBookmarks = () => {
  const t = useTranslations("Blogs.Bookmark");
  const { isLoaded, isSignedIn } = useAuth();
  const { request } = useBaseRequest();
  const queryClient = useQueryClient();
  const mode = isSignedIn ? "account" : "local";
  const queryKey = useMemo(() => [BLOG_BOOKMARKS_KEY, mode], [mode]);

  const { data, isLoading } = useQuery<TBookmarkedBlog[]>({
    queryKey,
    enabled: isLoaded,
    queryFn: async () => {
      if (!isSignedIn) return getLocalBookmarks();

      const local = await getLocalBookmarks().catch(() => []);
      if (local.length === 0) {
        return (await request<TListRes>({ url: "blog-bookmarks" })).data;
      }
      const res = await request<TListRes>({
        url: "blog-bookmarks/sync",
        method: "POST",
        data: { blogIds: local.map((b) => b.id) },
      });
      // Only once the account has them: a failed sync keeps them for next time.
      await clearLocalBookmarks().catch(() => undefined);
      return res.data;
    },
    // Every bookmark button mounts this query, and toggles are written
    // straight into the cache, so it needn't refetch per mount.
    staleTime: 5 * 60_000,
  });

  const bookmarks = useMemo(() => data ?? [], [data]);
  const ids = useMemo(() => new Set(bookmarks.map((b) => b.id)), [bookmarks]);

  const { mutate } = useMutation<
    void,
    Error,
    TToggleVars,
    TBookmarkedBlog[] | undefined
  >({
    mutationFn: async ({ blog, bookmarked }) => {
      if (isSignedIn) {
        await request({
          url: `blog-bookmarks/${encodeURIComponent(blog.id)}`,
          method: bookmarked ? "PUT" : "DELETE",
        });
      } else if (bookmarked) {
        await putLocalBookmark({
          ...blog,
          bookmarkedAt: new Date().toISOString(),
        });
      } else {
        await deleteLocalBookmark(blog.id);
      }
    },
    // Flip the icon right away; roll back if saving fails.
    onMutate: async ({ blog, bookmarked }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<TBookmarkedBlog[]>(queryKey);
      const without = (previous ?? []).filter((b) => b.id !== blog.id);
      queryClient.setQueryData<TBookmarkedBlog[]>(
        queryKey,
        bookmarked
          ? [{ ...blog, bookmarkedAt: new Date().toISOString() }, ...without]
          : without,
      );
      return previous;
    },
    onError: (_err, _vars, previous) => {
      if (previous) queryClient.setQueryData(queryKey, previous);
      showErrorNoti(t("error"));
    },
    // Toggled before the list had loaded: the cache only holds this one
    // post, so load the rest.
    onSettled: (_data, _err, _vars, previous) => {
      if (!previous) return queryClient.invalidateQueries({ queryKey });
    },
  });

  const isBookmarked = useCallback((id: string) => ids.has(id), [ids]);

  const toggle = useCallback(
    (blog: TBlog) => {
      // Store only the summary fields, never a detail page's body.
      const summary: TBlog = {
        id: blog.id,
        slug: blog.slug,
        title: blog.title,
        excerpt: blog.excerpt,
        categoryId: blog.categoryId,
        category: blog.category,
        subCategoryId: blog.subCategoryId,
        subCategory: blog.subCategory,
        coverImage: blog.coverImage,
        audioUrl: blog.audioUrl,
        readMinutes: blog.readMinutes,
        publishedAt: blog.publishedAt,
        updatedAt: blog.updatedAt,
      };
      mutate({ blog: summary, bookmarked: !ids.has(blog.id) });
    },
    [ids, mutate],
  );

  return { bookmarks, isBookmarked, toggle, isLoading: !isLoaded || isLoading };
};

export default useBlogBookmarks;
