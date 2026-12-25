"use client";

import { PUBLIC_BLOG_STALE_TIME } from "@/app/[locale]/blogs/blogs.data";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { TBlogDetail } from "@/types/blog.type";
import { useLocalStorage } from "@mantine/hooks";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import { buildArticleOutline } from "@/app/[locale]/blogs/[slug]/utils/buildArticleOutline";

const useContainer = () => {
  const { slug } = useParams();
  // Article body - the reading progress bar tracks scroll through it.
  const articleRef = useRef<HTMLElement>(null);

  const { data: blog, isLoading } = useApiQuery<
    { data: TBlogDetail },
    TBlogDetail
  >({
    url: `blogs/${encodeURIComponent(String(slug))}`,
    isPublic: true,
    key: ["public_blog_detail", slug],
    enabled: !!slug,
    select: (data) => data?.data,
    staleTime: PUBLIC_BLOG_STALE_TIME,
    // A 404 means the post doesn't exist / isn't published - don't retry it.
    retry: false,
  });

  // Anchors Title / Subtitle / Heading 1-3 so the outline can jump to them.
  const outline = useMemo(
    () => buildArticleOutline(blog?.content ?? ""),
    [blog?.content],
  );

  // A shared "#section" link: the body arrives after the browser's own
  // anchor jump already failed, so scroll once it is in the DOM.
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (!hash || outline.items.length === 0) return;
    document.getElementById(hash)?.scrollIntoView({ block: "start" });
  }, [outline]);

  // Readers practising characters can hide the pinyin over annotated words;
  // the choice is remembered across posts.
  const hasPinyin = useMemo(
    () => /<ruby\b[^>]*\sdata-rt="[^"]+"/.test(blog?.content ?? ""),
    [blog?.content],
  );
  const [hidePinyin, setHidePinyin] = useLocalStorage<boolean>({
    key: "blog-hide-pinyin",
    defaultValue: false,
  });

  return {
    blog,
    hasPinyin,
    hidePinyin,
    togglePinyin: () => setHidePinyin((hidden) => !hidden),
    contentHtml: outline.html,
    outlineItems: outline.items,
    articleRef,
    related: blog?.related ?? [],
    isLoading,
  };
};

export default useContainer;
