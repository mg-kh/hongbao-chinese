"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import DetailPurchaseCard from "@/components/DetailPurchaseCard/DetailPurchaseCard";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import MobilePurchaseBar from "@/components/MobilePurchaseBar/MobilePurchaseBar";
import { Link } from "@/i18n/navigation";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Anchor, Badge, Image, Text } from "@mantine/core";
import {
  BrainIcon,
  ChatTextIcon,
  GraphIcon,
  PencilSimpleLineIcon,
  PlayCircleIcon,
  TranslateIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";
import ExampleSample from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/ExampleSample/ExampleSample";
import FlashMapSample from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/FlashMapSample/FlashMapSample";
import MemoSpaceSample from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/MemoSpaceSample/MemoSpaceSample";
import PinyinSample from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/PinyinSample/PinyinSample";
import StrokeSample from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/StrokeSample/StrokeSample";
import FlashcardHero from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FlashcardHero/FlashcardHero";
import useContainer from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/useContainer";

const PageComponent = () => {
  const t = useTranslations("FlashcardDetail.PageComponent");
  const {
    flashcardDetail,
    isLoading,
    inCart,
    includedItems,
    handleBuyNow,
    handleToggleCart,
  } = useContainer();

  if (isLoading) {
    return (
      <ClientLayout>
        <LoaderComponent wrapperClass="absolute -translate-y-1/2! top-1/2! -translate-x-1/2 left-1/2" />
      </ClientLayout>
    );
  }

  if (!flashcardDetail) {
    return (
      <ClientLayout>
        <div className="flex! flex-col! items-center! gap-3! py-24! text-center!">
          <Text fw={700} size="lg">
            {t("not_found")}
          </Text>
          <Anchor component={Link} href="/shop?type=flashcard" size="sm">
            {t("back_to_shop")}
          </Anchor>
        </div>
      </ClientLayout>
    );
  }

  const price = flashcardDetail.price ?? 0;
  const isFree = !price;

  /** What every deck gives the learner, each with a live sample on demo words. */
  const features: {
    key: string;
    icon: React.ReactNode;
    title: string;
    body: string;
    sample: React.ReactNode;
    /** Hong Bao's own study tools, not just card content. */
    byHongbao?: boolean;
    /** Spans both columns (the map needs the width). */
    wide?: boolean;
  }[] = [
    {
      key: "map",
      icon: <GraphIcon size={18} weight="duotone" />,
      title: t("feature_map_title"),
      body: t("feature_map_body"),
      sample: <FlashMapSample />,
      byHongbao: true,
      wide: true,
    },
    {
      key: "pinyin",
      icon: <TranslateIcon size={18} weight="duotone" />,
      title: t("feature_pinyin_title"),
      body: t("feature_pinyin_body"),
      sample: <PinyinSample />,
    },
    {
      key: "examples",
      icon: <ChatTextIcon size={18} weight="duotone" />,
      title: t("feature_examples_title"),
      body: t("feature_examples_body"),
      sample: <ExampleSample />,
    },
    {
      key: "strokes",
      icon: <PlayCircleIcon size={18} weight="duotone" />,
      title: t("feature_strokes_title"),
      body: t("feature_strokes_body"),
      sample: <StrokeSample mode="watch" />,
    },
    {
      key: "write",
      icon: <PencilSimpleLineIcon size={18} weight="duotone" />,
      title: t("feature_write_title"),
      body: t("feature_write_body"),
      sample: <StrokeSample mode="write" />,
    },
    {
      key: "memo",
      icon: <BrainIcon size={18} weight="duotone" />,
      title: t("feature_memo_title"),
      body: t("feature_memo_body"),
      sample: <MemoSpaceSample />,
      byHongbao: true,
    },
  ];

  return (
    <ClientLayout>
      <div className="flex! flex-col! gap-6! py-5! md:py-8!">
        <CustomBreadCrumb
          links={[
            { label: t("home"), href: "/", isActive: true },
            { label: t("shop"), href: "/shop?type=flashcard", isActive: true },
            { label: flashcardDetail.name, href: "", isActive: false },
          ]}
        />

        {/* Same two-column layout as the course / mock test detail pages. */}
        <div className="grid! grid-cols-1! gap-6! lg:grid-cols-[minmax(0,1fr)_380px]! lg:gap-8!">
          <div className="lg:col-start-1! lg:row-start-1!">
            <FlashcardHero
              title={flashcardDetail.name}
              cardCount={flashcardDetail.cardCount}
            />
          </div>

          <aside className="lg:sticky! lg:top-24! lg:col-start-2! lg:row-span-2! lg:row-start-1! lg:self-start!">
            <DetailPurchaseCard
              media={
                flashcardDetail.imageUrl ? (
                  <Image
                    src={flashcardDetail.imageUrl}
                    alt={flashcardDetail.name}
                    fit="cover"
                    className="aspect-video! w-full! rounded-[18px]!"
                  />
                ) : undefined
              }
              price={price}
              perTime={1}
              isFree={isFree}
              promotion={flashcardDetail.promotion}
              lifetime
              includedItems={includedItems}
              inCart={inCart}
              onBuyNow={handleBuyNow}
              onToggleCart={handleToggleCart}
            />
          </aside>

          <section className="flex! flex-col! gap-4! lg:col-start-1!">
            <Text component="h2" fw={800} className="text-xl! sm:text-2xl!">
              {t("whats_inside")}
            </Text>
            <div className="grid! grid-cols-1! gap-3! md:grid-cols-2!">
              {features.map((f) => (
                <div
                  key={f.key}
                  className={`flex! min-w-0! flex-col! gap-3! rounded-2xl! bg-surface! p-3! ring-1! ring-gray-200! ${f.wide ? "md:col-span-2!" : ""}`}
                >
                  <div className="relative! min-w-0!">
                    {/* tells the learner this is demo content, not their deck */}
                    <span className="absolute! left-2! top-2! z-10! rounded-md! bg-surface! px-1.5! py-0.5! text-[10px]! font-bold! uppercase! tracking-wide! text-gray-500! ring-1! ring-gray-200!">
                      {t("sample_label")}
                    </span>

                    {/* display-only sample on demo words: no clicks, taps or focus */}
                    <div
                      inert
                      aria-hidden
                      className={`pointer-events-none! min-w-0! select-none! rounded-xl! bg-gray-50/70! p-3! pt-9! ${f.wide ? "" : "h-[300px]!"}`}
                    >
                      {f.sample}
                    </div>
                  </div>

                  <div className="flex! flex-col! gap-1.5! px-1! pb-1!">
                    <div className="flex! flex-wrap! items-center! gap-2!">
                      <span className="flex! h-8! w-8! items-center! justify-center! rounded-lg! bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!">
                        {f.icon}
                      </span>
                      <Text fw={700}>{f.title}</Text>
                      {f.byHongbao && (
                        <Badge
                          size="sm"
                          variant="light"
                          color="hongbao-red"
                          className="normal-case!"
                        >
                          {t("supported_by_hongbao")}
                        </Badge>
                      )}
                    </div>
                    <Text size="sm" c="gray.6" className="leading-relaxed!">
                      {f.body}
                    </Text>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <MobilePurchaseBar
          price={price}
          perTime={1}
          isFree={isFree}
          promotion={flashcardDetail.promotion}
          lifetime
          onBuyNow={handleBuyNow}
        />
      </div>
    </ClientLayout>
  );
};

export default PageComponent;
