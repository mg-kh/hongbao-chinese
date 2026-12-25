"use client";

import CardTile from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flashcards/components/CardTile/CardTile";
import useContainer from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/FlashMapPage/useContainer";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import {
  Button,
  Center,
  Loader,
  Paper,
  Select,
  Stack,
  Text,
} from "@mantine/core";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import React from "react";

const emptyClass =
  "border-dashed! border-gray-300! bg-gray-50/60! text-center!";

const FlashMapPage: React.FC = () => {
  const {
    userId,
    isLoading,
    hasDecks,
    isSubscribed,
    showDeckPicker,
    deck,
    deckOptions,
    changeDeck,
    deckCards,
    dueIds,
  } = useContainer();
  const t = useTranslations("Profile.FlashMap");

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
      ) : !hasDecks ? (
        <Paper
          withBorder
          bdrs={20}
          p={{ base: 28, sm: 40 }}
          className={emptyClass}
        >
          <Stack gap={12} align="center">
            <Text c="gray.6">
              {t(isSubscribed ? "empty_enrolled" : "empty")}
            </Text>
            <Button
              component={Link}
              href={isSubscribed ? "/shop?type=flashcard" : "/plans"}
              color="hongbao-red"
              radius="md"
            >
              {t(isSubscribed ? "browse_library" : "browse")}
            </Button>
          </Stack>
        </Paper>
      ) : deckCards.length === 0 ? (
        <Paper
          withBorder
          bdrs={20}
          p={{ base: 28, sm: 40 }}
          className={emptyClass}
        >
          <Text c="gray.6">{t("no_cards")}</Text>
        </Paper>
      ) : (
        <Stack gap={12}>
          <Text size="sm" c="gray.6">
            {t("card_count", { count: deckCards.length })}
          </Text>
          <div className="grid! grid-cols-[repeat(auto-fill,minmax(104px,1fr))]! gap-2! sm:grid-cols-[repeat(auto-fill,minmax(128px,1fr))]! sm:gap-3!">
            {deckCards.map((c) => (
              <CardTile
                key={c.id}
                card={c}
                due={dueIds.has(c.id)}
                variant="map"
                href={`/profile/${userId}/flash-map/${c.id}`}
              />
            ))}
          </div>
        </Stack>
      )}
    </Stack>
  );
};

export default FlashMapPage;
