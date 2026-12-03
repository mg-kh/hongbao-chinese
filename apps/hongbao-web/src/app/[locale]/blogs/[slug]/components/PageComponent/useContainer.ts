"use client";

import { PUBLIC_BLOG_STALE_TIME } from "@/app/[locale]/blogs/blogs.data";
import useApiQuery from "@/hooks/fetching/useApiQuery";
import { TBlogDetail } from "@/types/blog.type";
import { useParams } from "next/navigation";
import { useRef } from "react";

const useContainer = () => {
  const { slug } = useParams();
  // Article body - the reading progress bar tracks scroll through it.
  const articleRef = useRef<HTMLElement>(null);

  const { data: blog, isLoading } = useApiQuery<
    { data: TBlogDetail },
    TBlogDetail
  >({
    url: `blogs/${encodeURIComponent(String(slug))}`,
    key: ["public_blog_detail", slug],
    enabled: !!slug,
    select: (data) => data?.data,
    staleTime: PUBLIC_BLOG_STALE_TIME,
    // A 404 means the post doesn't exist / isn't published - don't retry it.
    retry: false,
  });

  return {
    blog,
    articleRef,
    related: blog?.related ?? [],
    isLoading,
  };
};

export default useContainer;
