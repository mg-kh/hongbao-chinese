"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import { Button, Center, Loader, Paper, Stack, Text } from "@mantine/core";
import { BrainIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import CardDialog from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flashcards/components/CardDialog/CardDialog";
import CardTile from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flashcards/components/CardTile/CardTile";
import useContainer from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flashcards/components/FlashcardDetailPage/useContainer";

const emptyClass =
  "border-dashed! border-gray-300! bg-gray-50/60! text-center!";

const FlashcardDetailPage = () => {
  const {
    userId,
    dueCount,
    dueIds,
    reviewHref,
    flashcard,
    cards,
    isLoading,
    isError,
    activeIndex,
    setActiveIndex,
  } = useContainer();
  const t = useTranslations("Profile.Flashcards");

  return (
    <Stack gap={20} className="flex-1!">
      <CustomBreadCrumb
        title={flashcard?.name}
        links={[
          {
            label: t("breadcrumb_profile"),
            href: `/profile/${userId}`,
            isActive: true,
          },
          {
            label: t("breadcrumb_flashcards"),
            href: `/profile/${userId}/my-purchases?type=flashcard`,
            isActive: true,
          },
          {
            label: flashcard?.name ?? t("breadcrumb_cards"),
            href: "",
            isActive: false,
          },
        ]}
      />

      {isLoading ? (
        <Center py={60}>
          <Loader color="hongbao-red" />
        </Center>
      ) : isError || !flashcard ? (
        <Paper
          withBorder
          bdrs={20}
          p={{ base: 28, sm: 40 }}
          className={emptyClass}
        >
          <Stack gap={12} align="center">
            <Text c="gray.6">{t("Detail.unavailable")}</Text>
            <Button
              component={Link}
              href="/shop?type=flashcard"
              color="hongbao-red"
              radius="md"
            >
              {t("browse")}
            </Button>
          </Stack>
        </Paper>
      ) : cards.length === 0 ? (
        <Paper
          withBorder
          bdrs={20}
          p={{ base: 28, sm: 40 }}
          className={emptyClass}
        >
          <Text c="gray.6">{t("Detail.no_cards")}</Text>
        </Paper>
      ) : (
        <Stack gap={12}>
          <div className="flex! flex-col! gap-3! rounded-xl! border! border-gray-100! bg-surface! p-4! sm:flex-row! sm:items-center! sm:justify-between!">
            <Text size="sm" c="gray.6">
              {dueCount > 0
                ? t("Detail.review_due", { count: dueCount })
                : t("Detail.review_none")}
            </Text>
            <Button
              component={Link}
              href={reviewHref}
              color="hongbao-red"
              radius="md"
              leftSection={<BrainIcon size={16} weight="fill" />}
              className="shrink-0!"
            >
              {t("Detail.review_button")}
            </Button>
          </div>
          <div className="grid! grid-cols-[repeat(auto-fill,minmax(104px,1fr))]! gap-2! sm:grid-cols-[repeat(auto-fill,minmax(128px,1fr))]! sm:gap-3!">
            {cards.map((c, i) => (
              <CardTile
                key={c.id}
                card={c}
                due={dueIds.has(c.id)}
                index={i}
                onClick={setActiveIndex}
              />
            ))}
          </div>
        </Stack>
      )}

      <CardDialog
        cards={cards}
        userId={String(userId)}
        deckName={flashcard?.name}
        index={activeIndex}
        onIndexChange={setActiveIndex}
      />
    </Stack>
  );
};

export default FlashcardDetailPage;
