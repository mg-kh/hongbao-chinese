"use client";

import CardDialog from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flashcards/components/CardDialog/CardDialog";
import CardTile from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flashcards/components/CardTile/CardTile";
import useContainer from "@/app/[locale]/(protected)/(profile)/profile/[userId]/memo-space/components/MemoSpacePage/useContainer";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import {
  Box,
  Button,
  Center,
  Loader,
  Paper,
  Progress,
  Select,
  Stack,
  Text,
} from "@mantine/core";
import {
  ArrowsClockwiseIcon,
  PlayIcon,
  TrophyIcon,
} from "@phosphor-icons/react";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";
import React from "react";

/**
 * Memo Space: the cards the user rated in Flashcards that are due now,
 * shown as previews like a Flashcards deck. Tapping one (or "Start review")
 * opens the same card dialog, where Again / Hard / Good / Easy sets the date
 * the card appears again.
 */
const MemoSpacePage: React.FC = () => {
  const {
    userId,
    isLoading,
    hasCards,
    showDeckPicker,
    deck,
    deckOptions,
    changeDeck,
    deckName,
    deckCardCount,
    sessionCards,
    doneIds,
    total,
    completedCount,
    percent,
    allDone,
    upcoming,
    activeIndex,
    setActiveIndex,
    startReview,
    practiceAgain,
  } = useContainer();
  const t = useTranslations("Profile.MemoSpace");
  const format = useFormatter();

  return (
    <Stack gap={20} className="flex-1!">
      <div className="flex! flex-col! gap-3! sm:flex-row! sm:items-center! sm:justify-between!">
        <CustomBreadCrumb
          title={t("title")}
          links={[
            {
              label: t("breadcrumb_profile"),
              href: `/profile/${userId}`,
              isActive: true,
            },
            { label: t("title"), href: "", isActive: false },
          ]}
        />
        {showDeckPicker && (
          <Select
            aria-label={t("deck_label")}
            data={deckOptions}
            value={deck}
            onChange={changeDeck}
            allowDeselect={false}
            radius="md"
            className="w-full! shrink-0! sm:w-64!"
          />
        )}
      </div>

      {isLoading ? (
        <Center py={60}>
          <Loader color="hongbao-red" />
        </Center>
      ) : !hasCards ? (
        <Paper
          withBorder
          bdrs={24}
          p={{ base: 32, sm: 48 }}
          className="border-dashed! border-gray-300! bg-gray-50/60! text-center!"
        >
          <Stack align="center" gap={12}>
            <Text c="gray.6" className="max-w-[420px]!">
              {t("empty")}
            </Text>
            <Button
              component={Link}
              href={`/profile/${userId}/my-purchases?type=flashcard`}
              color="hongbao-red"
              radius="md"
            >
              {t("go_to_flashcards")}
            </Button>
          </Stack>
        </Paper>
      ) : total > 0 ? (
        <Stack gap={14}>
          {/* progress + start */}
          <div className="flex! flex-col! gap-3! rounded-xl! border! border-gray-100! bg-surface! p-4! sm:flex-row! sm:items-center! sm:gap-5!">
            <Stack gap={6} className="min-w-0! flex-1!">
              <Text size="sm" fw={600} c="gray.7">
                {allDone
                  ? t("all_caught_up")
                  : t("reviewed_progress", {
                      completed: completedCount,
                      total,
                    })}
              </Text>
              <Progress
                value={percent}
                size="sm"
                radius="xl"
                color={allDone ? "green" : "hongbao-red"}
              />
            </Stack>
            {!allDone && (
              <Button
                color="hongbao-red"
                radius="md"
                onClick={startReview}
                leftSection={<PlayIcon size={14} weight="fill" />}
                className="shrink-0!"
              >
                {completedCount > 0 ? t("continue_review") : t("start_review")}
              </Button>
            )}
          </div>

          {/* due cards */}
          <div className="grid! grid-cols-[repeat(auto-fill,minmax(104px,1fr))]! gap-2! sm:grid-cols-[repeat(auto-fill,minmax(128px,1fr))]! sm:gap-3!">
            {sessionCards.map((c, i) => (
              <CardTile
                key={c.id}
                card={c}
                done={doneIds.has(c.id)}
                index={i}
                onClick={setActiveIndex}
              />
            ))}
          </div>
        </Stack>
      ) : (
        <Paper
          withBorder
          bdrs={24}
          p={{ base: 32, sm: 48 }}
          className="border-gray-200! bg-surface! text-center!"
        >
          <Stack align="center" gap={10}>
            <Box className="flex! items-center! justify-center! w-16! h-16! rounded-2xl! bg-hongbao-gold-50! text-hongbao-gold-600! dark:text-night-gold!">
              <TrophyIcon size={30} weight="fill" />
            </Box>
            <Text fw={700} size="lg">
              {t("all_caught_up")}
            </Text>
            <Text size="sm" c="gray.6" className="max-w-[360px]!">
              {t("nothing_due")}
            </Text>
            {upcoming && (
              <Text size="xs" c="gray.5">
                {t("next_review", {
                  when: format.dateTime(upcoming, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }),
                })}
              </Text>
            )}
            {deckCardCount > 0 && (
              <Button
                mt={12}
                radius="xl"
                color="hongbao-red"
                onClick={practiceAgain}
                leftSection={<ArrowsClockwiseIcon size={15} weight="bold" />}
              >
                {t("practice_again")}
              </Button>
            )}
          </Stack>
        </Paper>
      )}

      <CardDialog
        cards={sessionCards}
        userId={userId}
        deckName={deckName}
        index={activeIndex}
        onIndexChange={setActiveIndex}
      />
    </Stack>
  );
};

export default MemoSpacePage;
