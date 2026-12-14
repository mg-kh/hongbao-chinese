"use client";

import useBlogBookmarks from "@/hooks/useBlogBookmarks";
import { TBlog } from "@/types/blog.type";
import { ActionIcon, Tooltip } from "@mantine/core";
import { BookmarkSimpleIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  blog: TBlog;
  /**
   * `overlay`: round button pinned to the top-right of a card cover (the
   * cover must be `relative`). `icon`: inline ActionIcon matching ShareButton.
   */
  variant?: "overlay" | "icon";
}

/** Save / unsave a post. Works signed out (IndexedDB) and signed in (API). */
const BookmarkButton: React.FC<Props> = ({ blog, variant = "icon" }) => {
  const t = useTranslations("Blogs.Bookmark");
  const { isBookmarked, toggle } = useBlogBookmarks();
  const saved = isBookmarked(blog.id);
  const label = saved ? t("remove") : t("save");

  const onClick = (e: React.MouseEvent) => {
    // Cards are links: don't navigate when saving from one.
    e.preventDefault();
    e.stopPropagation();
    toggle(blog);
  };

  const icon = (
    <BookmarkSimpleIcon size={18} weight={saved ? "fill" : "regular"} />
  );

  if (variant === "overlay") {
    return (
      <Tooltip label={label} withArrow>
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          aria-pressed={saved}
          className={`absolute! top-3! right-3! z-10! flex! h-9! w-9! cursor-pointer! items-center! justify-center! rounded-full! border-0! bg-white/90! shadow-[0_4px_14px_-6px_rgba(0,0,0,0.35)]! backdrop-blur-sm! transition-[color,transform]! duration-200! hover:scale-105! dark:bg-black/60! ${
            saved
              ? "text-hongbao-red-600! dark:text-night-red!"
              : // gray-* is inverted in dark mode, so gray-900 reads as near-white there.
                "text-gray-700! hover:text-hongbao-red-600! dark:text-gray-900! dark:hover:text-night-red!"
          }`}
        >
          {icon}
        </button>
      </Tooltip>
    );
  }

  return (
    <Tooltip label={label} withArrow>
      <ActionIcon
        size="lg"
        radius="md"
        variant="default"
        onClick={onClick}
        aria-label={label}
        aria-pressed={saved}
        className={saved ? "text-hongbao-red-600! dark:text-night-red!" : ""}
      >
        {icon}
      </ActionIcon>
    </Tooltip>
  );
};

export default BookmarkButton;
