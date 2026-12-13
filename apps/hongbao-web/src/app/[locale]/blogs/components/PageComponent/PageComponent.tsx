"use client";

import MobileBottomNav from "@/components/Navbar/MobileBottomNav/MobileBottomNav";
import { publicBottomNavItems } from "@/components/Navbar/MobileBottomNav/publicNavItems";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import BlogCard from "@/app/[locale]/blogs/components/PageComponent/components/BlogCard/BlogCard";
import FeaturedArticle from "@/app/[locale]/blogs/components/PageComponent/components/FeaturedArticle/FeaturedArticle";
import { Container, Select, Text, TextInput } from "@mantine/core";
import {
  ArticleIcon,
  BookmarkSimpleIcon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import useContainer, {
  ALL_CATEGORIES,
  SAVED,
} from "@/app/[locale]/blogs/components/PageComponent/useContainer";

const PageComponent = () => {
  const {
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
    total,
    isSaved,
    savedCount,
    isLoading,
  } = useContainer();
  const t = useTranslations("Blogs.ListPage");
  const filters = [
    { id: ALL_CATEGORIES, label: t("all") },
    ...categories.map((c) => ({ id: c.id, label: c.name })),
    {
      id: SAVED,
      label:
        savedCount > 0 ? t("saved_count", { count: savedCount }) : t("saved"),
    },
  ];

  return (
    <ClientLayout size={"100%"} p={0} hideFooterOnMobile>
      {/* masthead: same warm mesh + grain as the article hero */}
      <header className="hb-article-hero relative! overflow-hidden!">
        <div className="hb-grain pointer-events-none! absolute! inset-0!" />

        <Container size={"lg"} px={{ base: 16, sm: 24 }} className="relative!">
          <div className="pt-12! pb-12! sm:pt-16! md:pt-20! md:pb-16!">
            <div className="min-w-0!">
              <Text
                component="h1"
                fw={700}
                className="m-0! text-[2.25rem]! leading-[1.08]! tracking-[-0.015em]! text-balance! text-[#2a1416]! sm:text-5xl! md:text-[3.75rem]! dark:text-[#ece4da]!"
              >
                {t("title")}
              </Text>

              <Text className="mt-5! max-w-[560px]! text-base! leading-relaxed! text-pretty! text-gray-600! sm:text-lg!">
                {t("subtitle")}
              </Text>

              <div className="mt-8! max-w-[460px]!">
                <TextInput
                  value={search}
                  onChange={(e) => setSearch(e.currentTarget.value)}
                  placeholder={t("search_placeholder")}
                  size="md"
                  radius="xl"
                  aria-label={t("search_aria")}
                  leftSection={<MagnifyingGlassIcon size={17} />}
                  classNames={{
                    input:
                      "border! border-hongbao-gold-200/80! bg-white/70! shadow-[0_8px_24px_-14px_rgba(122,31,31,0.3)]! backdrop-blur-md! focus:border-hongbao-gold-400! dark:border-white/10! dark:bg-white/[0.04]! dark:focus:border-night-gold/50!",
                  }}
                />
              </div>
            </div>
          </div>
        </Container>

        <div className="absolute! inset-x-0! bottom-0! h-px! bg-gradient-to-r! from-transparent! via-hongbao-gold-400/60! to-transparent! dark:via-night-gold/30!" />
      </header>

      {/* sticky topic bar */}
      <div className="sticky! top-20! z-20! border-b! border-gray-200! bg-surface/85! backdrop-blur-md!">
        <Container size={"lg"} px={{ base: 16, sm: 24 }}>
          <div className="flex! flex-col! gap-2! py-3! sm:flex-row! sm:items-center! sm:gap-4!">
            <nav
              aria-label={t("topics_aria")}
              className="flex! min-w-0! flex-1! gap-1! overflow-x-auto! [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {filters.map((f) => {
                const active = categoryId === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCategoryId(f.id)}
                    aria-pressed={active}
                    className={`shrink-0! cursor-pointer! rounded-full! border! px-4! py-1.5! text-sm! font-medium! transition-colors! duration-200! ease-out! ${
                      active
                        ? "border-gray-900! bg-gray-900! text-gray-50!"
                        : "border-transparent! bg-transparent! text-gray-600! hover:border-gray-200! hover:text-gray-900!"
                    }`}
                  >
                    {f.id === SAVED && (
                      <BookmarkSimpleIcon
                        size={14}
                        weight={active ? "fill" : "regular"}
                        className="-mt-0.5! mr-1.5! inline-block! align-middle!"
                      />
                    )}
                    {f.label}
                  </button>
                );
              })}
            </nav>
            {/* only when the picked topic has sub-topics with published posts */}
            {subCategoryOptions.length > 0 && (
              <Select
                aria-label={t("subtopics_aria")}
                placeholder={t("all_subtopics")}
                data={subCategoryOptions}
                value={subCategoryId === ALL_CATEGORIES ? null : subCategoryId}
                onChange={(v) => setSubCategoryId(v ?? ALL_CATEGORIES)}
                clearable
                size="sm"
                radius="xl"
                comboboxProps={{ withinPortal: true }}
                className="w-full! shrink-0! sm:w-[220px]!"
                classNames={{
                  input:
                    "border-gray-200! bg-white/70! dark:border-white/10! dark:bg-white/[0.04]!",
                }}
              />
            )}
          </div>
        </Container>
      </div>

      <Container size={"lg"} px={{ base: 16, sm: 24 }}>
        <div className="pt-10! pb-16! sm:pt-14! sm:pb-24!">
          {isLoading ? (
            <LoaderComponent h={320} />
          ) : total === 0 ? (
            <div className="flex! flex-col! items-center! gap-3! py-20! text-center!">
              <div className="flex! h-14! w-14! items-center! justify-center! rounded-2xl! border! border-hongbao-gold-200! bg-hongbao-gold-50! text-hongbao-gold-700! dark:border-night-gold/20! dark:text-night-gold!">
                {isSaved ? (
                  <BookmarkSimpleIcon size={26} />
                ) : (
                  <ArticleIcon size={26} />
                )}
              </div>
              <Text fw={700} className="text-xl! text-gray-900!">
                {isSaved ? t("saved_empty_title") : t("empty_title")}
              </Text>
              <Text className="max-w-[360px]! text-sm! text-gray-600!">
                {isSaved ? t("saved_empty_body") : t("empty_body")}
              </Text>
            </div>
          ) : (
            <>
              {featured && (
                <div className="mb-14! sm:mb-16!">
                  <FeaturedArticle blog={featured} />
                </div>
              )}

              {rest.length > 0 && (
                <>
                  {featured && (
                    <div className="mb-8! flex! items-center! gap-4!">
                      <Text
                        component="h2"
                        fw={700}
                        className="m-0! shrink-0! text-2xl! text-gray-900!"
                      >
                        {t("latest")}
                      </Text>
                      <span className="h-px! flex-1! bg-gray-200!" />
                    </div>
                  )}
                  <div className="grid! grid-cols-1! gap-x-8! gap-y-12! sm:grid-cols-2! lg:grid-cols-3!">
                    {rest.map((b) => (
                      <BlogCard key={b.id} blog={b} />
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </Container>

      {/* mobile: replaces the footer with the shared public bottom bar */}
      <MobileBottomNav items={publicBottomNavItems} />
    </ClientLayout>
  );
};

export default PageComponent;
