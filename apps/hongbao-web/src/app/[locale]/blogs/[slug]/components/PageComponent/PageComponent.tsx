"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import RichTextContent from "@/components/RichTextContent/RichTextContent";
import ShareButton from "@/components/ShareButton/ShareButton";
import { Link } from "@/i18n/navigation";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import MobileBottomNav from "@/components/Navbar/MobileBottomNav/MobileBottomNav";
import { publicBottomNavItems } from "@/components/Navbar/MobileBottomNav/publicNavItems";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { Box, Button, Container, Paper, Stack, Text } from "@mantine/core";
import {
  ArrowLeftIcon,
  ArticleIcon,
  ClockIcon,
  HeadphonesIcon,
} from "@phosphor-icons/react";
import React from "react";
import { useTranslations } from "next-intl";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import { BLOG_PUBLISHER } from "@/app/[locale]/blogs/blogs.data";
import BlogCard from "@/app/[locale]/blogs/components/PageComponent/components/BlogCard/BlogCard";
import PublisherAvatar from "@/app/[locale]/blogs/components/PublisherAvatar/PublisherAvatar";
import ArticleAudioPlayer from "@/app/[locale]/blogs/[slug]/components/ArticleAudioPlayer/ArticleAudioPlayer";
import ArticleOutline from "@/app/[locale]/blogs/[slug]/components/ArticleOutline/ArticleOutline";
import PinyinToggle from "@/app/[locale]/blogs/[slug]/components/PinyinToggle/PinyinToggle";
import ReadingProgress from "@/app/[locale]/blogs/[slug]/components/ReadingProgress/ReadingProgress";
import useContainer from "@/app/[locale]/blogs/[slug]/components/PageComponent/useContainer";

const PageComponent = () => {
  const {
    blog,
    contentHtml,
    outlineItems,
    hasPinyin,
    hidePinyin,
    togglePinyin,
    articleRef,
    related,
    isLoading,
  } = useContainer();
  const t = useTranslations("Blogs.DetailPage");

  if (isLoading) {
    return (
      <ClientLayout>
        <LoaderComponent h={320} />
      </ClientLayout>
    );
  }

  if (!blog) {
    return (
      <ClientLayout>
        <Stack align="center" gap={14} className="py-24!">
          <Box className="flex! items-center! justify-center! w-16! h-16! rounded-2xl! bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!">
            <ArticleIcon size={30} />
          </Box>
          <Text fw={700} size="lg">
            {t("not_found_title")}
          </Text>
          <Text size="sm" c="gray.6" ta="center">
            {t("not_found_body")}
          </Text>
          <Button
            component={Link}
            href="/blogs"
            color="hongbao-red"
            radius="md"
            leftSection={<ArrowLeftIcon size={15} weight="bold" />}
          >
            {t("back_to_blogs")}
          </Button>
        </Stack>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout size={"100%"} p={0} hideFooterOnMobile>
      <ReadingProgress targetRef={articleRef} />

      {/* ---------- hero: breadcrumb, category, headline, dek, byline, audio ---------- */}
      <Box
        component="header"
        className="hb-article-hero relative! overflow-hidden!"
      >
        <Box className="hb-grain pointer-events-none! absolute! inset-0!" />

        <Container size={"md"} px={{ base: 16, sm: 24 }} className="relative!">
          <div className="mx-auto! max-w-[720px]! pt-6! pb-10! sm:pt-8! sm:pb-14!">
            <div className="mb-8! sm:mb-12!">
              <CustomBreadCrumb
                links={[
                  { label: t("home"), href: "/", isActive: true },
                  { label: t("blogs"), href: "/blogs", isActive: true },
                  { label: blog.title, href: "", isActive: false },
                ]}
              />
            </div>

            {/* eyebrow: category pill + audio badge */}
            <div className="mb-5! flex! flex-wrap! items-center! gap-2!">
              <span className="max-w-full! truncate! rounded-full! border! border-hongbao-gold-300/80! bg-white/60! px-3! py-1! text-[0.68rem]! font-semibold! uppercase! tracking-[0.18em]! text-hongbao-gold-800! dark:border-night-gold/30! dark:bg-white/[0.04]! dark:text-night-gold!">
                {blog.category.name}
              </span>
              {blog.audioUrl && (
                <span className="inline-flex! items-center! gap-1.5! rounded-full! bg-hongbao-red-50! px-2.5! py-1! text-[0.68rem]! font-semibold! text-hongbao-red-700! dark:bg-night-red/10! dark:text-night-red!">
                  <HeadphonesIcon size={12} weight="bold" />
                  {t("audio_available")}
                </span>
              )}
            </div>

            <Text
              component="h1"
              fw={700}
              className="m-0! text-[2rem]! sm:text-[2.6rem]! md:text-[3rem]! leading-[1.15]! tracking-[-0.015em]! text-balance! text-[#2a1416]! dark:text-[#f3ece9]!"
            >
              {blog.title}
            </Text>

            {blog.excerpt && (
              <Text className="mt-5! text-[1.0625rem]! sm:text-[1.2rem]! leading-relaxed! text-pretty! text-gray-600!">
                {blog.excerpt}
              </Text>
            )}

            {/* byline + share */}
            <div className="mt-8! flex! items-center! justify-between! gap-4! border-y! border-hongbao-gold-200/70! py-4! dark:border-white/10!">
              <div className="flex! min-w-0! items-center! gap-3!">
                <PublisherAvatar size={42} />
                <div className="min-w-0!">
                  <Text size="sm" fw={600} truncate className="text-gray-900!">
                    {BLOG_PUBLISHER}
                  </Text>
                  <div className="flex! flex-wrap! items-center! gap-x-2! gap-y-0.5! text-gray-500!">
                    {blog.publishedAt && (
                      <>
                        <Text
                          component="time"
                          dateTime={blog.publishedAt}
                          className="text-xs! whitespace-nowrap!"
                        >
                          {formatBlogDate(blog.publishedAt)}
                        </Text>
                        <span className="h-1! w-1! shrink-0! rounded-full! bg-hongbao-gold-500! dark:bg-night-gold!" />
                      </>
                    )}
                    <span className="inline-flex! items-center! gap-1!">
                      <ClockIcon size={12} />
                      <Text className="text-xs! whitespace-nowrap!">
                        {t("min_read", { minutes: blog.readMinutes })}
                      </Text>
                    </span>
                  </div>
                </div>
              </div>
              <div className="shrink-0!">
                <ShareButton title={blog.title} text={blog.excerpt} variant="icon" />
              </div>
            </div>

            {/* listen: right under the byline so it's seen before scrolling */}
            {blog.audioUrl && (
              <div className="mt-6!">
                <ArticleAudioPlayer src={blog.audioUrl} />
              </div>
            )}
          </div>
        </Container>

        <Box className="absolute! inset-x-0! bottom-0! h-px! bg-gradient-to-r! from-transparent! via-hongbao-gold-400/60! to-transparent! dark:via-night-gold/30!" />
      </Box>

      {/* ---------- article body + outline ---------- */}
      {/* Three columns on desktop keep the article centred under the hero;
          the outline sits in the right gutter. */}
      <Container size={"xl"} px={{ base: 16, sm: 24 }}>
        <div className="lg:grid! lg:grid-cols-[minmax(0,1fr)_minmax(0,720px)_minmax(0,1fr)]! lg:gap-10!">
          <article
            ref={articleRef}
            className={`mx-auto! max-w-[720px]! pt-10! pb-12! sm:pt-14! sm:pb-16! lg:col-start-2! lg:w-full! ${
              hidePinyin ? "hb-hide-pinyin" : ""
            }`}
          >
            {(outlineItems.length > 0 || hasPinyin) && (
              <div className="mb-8! flex! flex-col! gap-3! lg:hidden!">
                <ArticleOutline items={outlineItems} variant="inline" />
                {hasPinyin && (
                  <PinyinToggle
                    hidden={hidePinyin}
                    onToggle={togglePinyin}
                    className="self-start!"
                  />
                )}
              </div>
            )}
            {/* `rte-content` mirrors the editor's content typography, so the post
                renders exactly as it was authored. */}
            <RichTextContent html={contentHtml} className="rte-content" />
          </article>

          <aside className="hidden! lg:block! pt-14! pb-16!">
            {/* Map and pinyin toggle stick together while reading. */}
            <div className="sticky! top-[104px]! flex! max-h-[calc(100vh-128px)]! max-w-[240px]! flex-col! gap-5!">
              <ArticleOutline
                items={outlineItems}
                variant="sidebar"
                className="min-h-0!"
              />
              {hasPinyin && (
                <PinyinToggle
                  hidden={hidePinyin}
                  onToggle={togglePinyin}
                  className="shrink-0! self-start!"
                />
              )}
            </div>
          </aside>
        </div>
      </Container>

      {/* ---------- keep reading ---------- */}
      {related.length > 0 && (
        <section className="border-t! border-gray-200! bg-hongbao-cream-50/50! py-12! sm:py-16! dark:border-white/10! dark:bg-white/[0.02]!">
          <Container size={"lg"} px={{ base: 16, sm: 24 }}>
            <div className="mb-8! flex! items-center! gap-3!">
              <span className="h-px! w-8! bg-hongbao-gold-500! dark:bg-night-gold!" />
              <Text
                component="h2"
                fw={700}
                className="m-0! text-[1.5rem]! sm:text-[1.75rem]! text-[#2a1416]! dark:text-[#f3ece9]!"
              >
                {t("keep_reading")}
              </Text>
            </div>
            <div className="grid! grid-cols-1! gap-x-6! gap-y-10! sm:grid-cols-2! lg:grid-cols-3!">
              {related.map((b) => (
                <BlogCard key={b.id} blog={b} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ---------- footer CTA ---------- */}
      <Container size={"lg"} px={{ base: 16, sm: 24 }}>
        <Paper
          withBorder
          bdrs={24}
          p={{ base: 24, sm: 40 }}
          className="my-12! border-gray-200! bg-gradient-to-br! from-hongbao-cream-50! to-hongbao-red-50/60!"
        >
          <Stack align="center" gap={10}>
            <Text
              fw={700}
              className="text-xl! sm:text-2xl!"
              ta="center"
            >
              {t("cta_title")}
            </Text>
            <Text size="sm" c="gray.6" ta="center" className="max-w-[420px]!">
              {t("cta_body")}
            </Text>
            <Button
              component={Link}
              href="/"
              color="hongbao-red"
              radius="md"
              size="md"
              className="mt-2!"
            >
              {t("cta_button")}
            </Button>
          </Stack>
        </Paper>
      </Container>

      <MobileBottomNav items={publicBottomNavItems} />
    </ClientLayout>
  );
};

export default PageComponent;
