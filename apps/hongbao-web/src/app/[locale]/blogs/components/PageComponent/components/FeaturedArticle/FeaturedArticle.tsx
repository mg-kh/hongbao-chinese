import { Link } from "@/i18n/navigation";
import { TBlog } from "@/types/blog.type";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { editorialSerifFamily } from "@/fonts/editorialSerif";
import { BLOG_PUBLISHER } from "@/app/[locale]/blogs/blogs.data";
import AudioBadge from "@/app/[locale]/blogs/components/AudioBadge/AudioBadge";
import CoverFallback from "@/app/[locale]/blogs/components/CoverFallback/CoverFallback";
import PublisherAvatar from "@/app/[locale]/blogs/components/PublisherAvatar/PublisherAvatar";
import { Text } from "@mantine/core";
import { ArrowRightIcon, ClockIcon } from "@phosphor-icons/react";
import Image from "next/image";
import React from "react";
import { useTranslations } from "next-intl";

interface Props {
  blog: TBlog;
}

/** Lead story: large cover beside a serif headline; stacks on mobile. */
const FeaturedArticle: React.FC<Props> = ({ blog }) => {
  const t = useTranslations("Blogs.FeaturedArticle");

  return (
    <Link
      href={`/blogs/${blog.slug}`}
      className="group! grid! grid-cols-1! items-center! gap-6! no-underline! md:grid-cols-[1.15fr_1fr]! md:gap-10! lg:gap-14!"
    >
      {/* cover */}
      <div className="relative! aspect-[16/10]! overflow-hidden! rounded-3xl! border! border-gray-200! bg-gray-100! shadow-[0_24px_60px_-30px_rgba(122,31,31,0.45)]! dark:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)]!">
        {blog.coverImage ? (
          <Image
            src={blog.coverImage}
            alt=""
            fill
            unoptimized
            priority
            sizes="(min-width: 768px) 55vw, 100vw"
            className="object-cover! transition-transform! duration-700! ease-out! group-hover:scale-[1.03]!"
          />
        ) : (
          <CoverFallback label={blog.category.name} />
        )}
        {blog.audioUrl && <AudioBadge />}
      </div>

      {/* text */}
      <div className="min-w-0!">
        <div className="mb-4! flex! flex-wrap! items-center! gap-x-3! gap-y-2!">
          <span className="rounded-full! border! border-hongbao-gold-300/70! bg-hongbao-gold-50! px-2.5! py-0.5! text-[0.65rem]! font-semibold! uppercase! tracking-[0.18em]! text-hongbao-gold-800! dark:border-night-gold/30! dark:text-night-gold!">
            {t("featured")}
          </span>
          <Text
            truncate
            className="text-[0.65rem]! font-semibold! uppercase! tracking-[0.2em]! text-gray-500!"
          >
            {blog.category.name}
          </Text>
        </div>

        <Text
          component="h2"
          fw={700}
          lineClamp={3}
          style={{ fontFamily: editorialSerifFamily }}
          className="m-0! text-[1.75rem]! leading-[1.15]! tracking-[-0.01em]! text-balance! text-[#2a1416]! transition-colors! duration-200! group-hover:text-hongbao-red-700! sm:text-[2.25rem]! dark:text-[#f3ece9]! dark:group-hover:text-night-red!"
        >
          {blog.title}
        </Text>

        <Text
          lineClamp={3}
          className="mt-4! text-base! leading-relaxed! text-pretty! text-gray-600!"
        >
          {blog.excerpt}
        </Text>

        <div className="mt-6! flex! flex-wrap! items-center! gap-x-3! gap-y-2! text-xs! text-gray-500!">
          <PublisherAvatar size={28} />
          <span className="font-medium! text-gray-800!">{BLOG_PUBLISHER}</span>
          {blog.publishedAt && (
            <>
              <span className="h-1! w-1! rounded-full! bg-hongbao-gold-500! dark:bg-night-gold!" />
              <time dateTime={blog.publishedAt}>
                {formatBlogDate(blog.publishedAt)}
              </time>
            </>
          )}
          <span className="inline-flex! items-center! gap-1!">
            <ClockIcon size={12} />
            {t("min_read", { minutes: blog.readMinutes })}
          </span>
        </div>

        <span className="mt-7! inline-flex! items-center! gap-2! text-sm! font-semibold! text-gray-900! underline! decoration-hongbao-gold-400! decoration-1! underline-offset-[6px]! transition-colors! group-hover:text-hongbao-red-700! dark:decoration-night-gold/60! dark:group-hover:text-night-red!">
          {t("read_article")}
          <ArrowRightIcon
            size={14}
            weight="bold"
            className="transition-transform! duration-200! group-hover:translate-x-1!"
          />
        </span>
      </div>
    </Link>
  );
};

// Memoized: the list page re-renders on every filter change, but a card only
// changes when its post does (query data keeps stable references).
export default React.memo(FeaturedArticle);
