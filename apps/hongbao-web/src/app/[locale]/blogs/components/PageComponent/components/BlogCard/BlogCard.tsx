import { Link } from "@/i18n/navigation";
import { TBlog } from "@/types/blog.type";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { BLOG_PUBLISHER } from "@/app/[locale]/blogs/blogs.data";
import AudioBadge from "@/app/[locale]/blogs/components/AudioBadge/AudioBadge";
import BookmarkButton from "@/app/[locale]/blogs/components/BookmarkButton/BookmarkButton";
import CoverFallback from "@/app/[locale]/blogs/components/CoverFallback/CoverFallback";
import PublisherAvatar from "@/app/[locale]/blogs/components/PublisherAvatar/PublisherAvatar";
import { Text } from "@mantine/core";
import Image from "next/image";
import React from "react";
import { useTranslations } from "next-intl";

interface Props {
  blog: TBlog;
}

/** Editorial grid card: bordered card with cover on top, gold category eyebrow, serif title. */
const BlogCard: React.FC<Props> = ({ blog }) => {
  const t = useTranslations("Blogs.BlogCard");

  return (
    <Link
      href={`/blogs/${blog.slug}`}
      className="group! flex! h-full! flex-col! overflow-hidden! rounded-2xl! border! border-gray-200! bg-white! no-underline! shadow-[0_10px_30px_-18px_rgba(122,31,31,0.35)]! transition-[border-color,box-shadow]! duration-300! hover:border-hongbao-red-200! hover:shadow-[0_18px_40px_-18px_rgba(122,31,31,0.45)]! dark:bg-transparent! dark:shadow-[0_10px_30px_-18px_rgba(0,0,0,0.7)]!"
    >
      {/* cover: clipped to the card's rounded top corners */}
      <div className="relative! aspect-[16/10]! overflow-hidden! border-b! border-gray-200! bg-gray-100!">
        {blog.coverImage ? (
          <Image
            src={blog.coverImage}
            alt=""
            fill
            unoptimized
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover! transition-transform! duration-700! ease-out! group-hover:scale-[1.04]!"
          />
        ) : (
          <CoverFallback />
        )}
        {blog.audioUrl && <AudioBadge />}
        <BookmarkButton blog={blog} variant="overlay" />
      </div>

      {/* body */}
      <div className="flex! flex-1! flex-col! p-5!">
        <div className="mb-2.5! flex! items-center! gap-2.5!">
          <span className="h-px! w-5! shrink-0! bg-hongbao-gold-500! dark:bg-night-gold!" />
          <Text
            truncate
            className="text-[0.65rem]! font-semibold! uppercase! tracking-[0.2em]! text-hongbao-gold-800! dark:text-night-gold!"
          >
            {blog.category.name}
          </Text>
        </div>

        <Text
          component="h3"
          fw={700}
          lineClamp={2}
          className="m-0! text-[1.2rem]! leading-snug! text-[#2a1416]! transition-colors! duration-200! group-hover:text-hongbao-red-700! dark:text-[#ece4da]! dark:group-hover:text-night-red!"
        >
          {blog.title}
        </Text>

        <Text
          lineClamp={2}
          className="mt-2! flex-1! text-sm! leading-relaxed! text-gray-600!"
        >
          {blog.excerpt}
        </Text>

        <div className="mt-4! flex! items-center! gap-2! text-xs! text-gray-500!">
          <PublisherAvatar size={20} />
          <span className="truncate! font-medium! text-gray-700!">
            {BLOG_PUBLISHER}
          </span>
          {blog.publishedAt && (
            <>
              <span className="h-1! w-1! shrink-0! rounded-full! bg-gray-300!" />
              <time dateTime={blog.publishedAt} className="shrink-0!">
                {formatBlogDate(blog.publishedAt)}
              </time>
            </>
          )}
          <span className="h-1! w-1! shrink-0! rounded-full! bg-gray-300!" />
          <span className="shrink-0!">
            {t("min", { minutes: blog.readMinutes })}
          </span>
        </div>
      </div>
    </Link>
  );
};

// Memoized: the list page re-renders on every filter change, but a card only
// changes when its post does (query data keeps stable references).
export default React.memo(BlogCard);
