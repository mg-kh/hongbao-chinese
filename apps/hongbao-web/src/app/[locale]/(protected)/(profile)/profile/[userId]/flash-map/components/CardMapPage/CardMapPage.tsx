"use client";

import MeaningDialog from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/MeaningDialog/MeaningDialog";
import ConnectionMap from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/ConnectionMap/ConnectionMap";
import useContainer, {
  type TConnectionFilter,
} from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/CardMapPage/useContainer";
import SpeakButton from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flashcards/components/SpeakButton/SpeakButton";
import { wordTypeLabel } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flashcards/wordType";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import { Link } from "@/i18n/navigation";
import {
  Badge,
  Button,
  Center,
  Loader,
  Paper,
  SegmentedControl,
  Stack,
  Text,
} from "@mantine/core";
import { GraphIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

const emptyClass =
  "border-dashed! border-gray-300! bg-gray-50/60! text-center!";

const CardMapPage: React.FC = () => {
  const {
    userId,
    isLoading,
    card,
    branches,
    totalCount,
    relatedCount,
    filter,
    setFilter,
    flashMapHref,
    openCard,
    previewCard,
    openPreview,
    closePreview,
  } = useContainer();
  const t = useTranslations("Profile.FlashMap");
  const tType = useTranslations("Profile.Flashcards.WordType");
  const typeLabel = card ? wordTypeLabel(card.type, tType) : null;

  return (
    <Stack gap={20} className="flex-1!">
      <CustomBreadCrumb
        title={card?.cnWord ?? t("title")}
        links={[
          {
            label: t("breadcrumb_profile"),
            href: `/profile/${userId}`,
            isActive: true,
          },
          { label: t("title"), href: flashMapHref, isActive: true },
          {
            label: card?.cnWord ?? t("Detail.breadcrumb_card"),
            href: "",
            isActive: false,
          },
        ]}
      />

      {isLoading ? (
        <Center py={60}>
          <Loader color="hongbao-red" />
        </Center>
      ) : !card ? (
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
              href={flashMapHref}
              color="hongbao-red"
              radius="md"
            >
              {t("Detail.back")}
            </Button>
          </Stack>
        </Paper>
      ) : (
        <>
          {/* the selected card */}
          <Paper
            withBorder
            bdrs={20}
            p={{ base: 16, sm: 20 }}
            className="border-gray-100! bg-surface!"
          >
            <div className="flex! flex-col! gap-4! sm:flex-row! sm:items-center!">
              <div className="flex! items-center! gap-3!">
                <Text
                  lang="zh"
                  className="text-4xl! font-bold! leading-tight! text-gray-900!"
                >
                  {card.cnWord}
                </Text>
                <SpeakButton text={card.cnWord} />
              </div>
              <Stack gap={6} className="min-w-0! flex-1!">
                <div className="flex! flex-wrap! items-center! gap-1.5!">
                  {card.pinyin && (
                    <Text size="sm" fw={600} c="gray.7">
                      {card.pinyin}
                    </Text>
                  )}
                  {typeLabel && (
                    <Badge size="xs" radius="sm" variant="light" color="gray">
                      {typeLabel}
                    </Badge>
                  )}
                  {card.flashcard && (
                    <Badge
                      size="xs"
                      radius="sm"
                      variant="light"
                      color="hongbao-orange"
                    >
                      {card.flashcard.name}
                    </Badge>
                  )}
                </div>
                {card.meaningEn && (
                  <Text size="sm" c="gray.7" lang="en">
                    {card.meaningEn}
                  </Text>
                )}
                {card.meaningMm && (
                  <Text size="sm" c="gray.7" lang="my">
                    {card.meaningMm}
                  </Text>
                )}
              </Stack>
            </div>
          </Paper>

          {/* connections */}
          <Paper
            withBorder
            bdrs={20}
            p={{ base: 12, sm: 16 }}
            className="border-gray-100! bg-surface!"
          >
            <div className="mb-2! flex! flex-wrap! items-center! gap-2! px-1!">
              <GraphIcon
                size={18}
                weight="fill"
                className="text-hongbao-orange-600! dark:text-night-orange!"
              />
              <Text size="sm" fw={700} c="gray.8">
                {t("Detail.connections", { count: relatedCount })}
              </Text>
              {totalCount > 0 && (
                <SegmentedControl
                  size="xs"
                  radius="md"
                  className="ml-auto!"
                  value={filter}
                  onChange={(v) => setFilter(v as TConnectionFilter)}
                  data={[
                    { value: "all", label: t("Detail.filter_all") },
                    { value: "char", label: t("Detail.filter_chinese") },
                    { value: "pinyin", label: t("Detail.filter_pinyin") },
                  ]}
                />
              )}
            </div>
            {totalCount === 0 ? (
              <Text size="sm" c="gray.6" ta="center" py={40}>
                {t("Detail.no_connections")}
              </Text>
            ) : relatedCount === 0 ? (
              <Text size="sm" c="gray.6" ta="center" py={40}>
                {t("Detail.no_filtered_connections")}
              </Text>
            ) : (
              <>
                <ConnectionMap
                  key={`${card.id}-${filter}`}
                  card={card}
                  branches={branches}
                  onSelect={openCard}
                  onPreview={openPreview}
                />
                <Text size="xs" c="gray.5" ta="center" mt={4}>
                  {t("Detail.hint")}
                </Text>
              </>
            )}
          </Paper>
        </>
      )}

      <MeaningDialog
        card={previewCard}
        onClose={closePreview}
        onOpenMap={openCard}
      />
    </Stack>
  );
};

export default CardMapPage;
