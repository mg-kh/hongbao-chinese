"use client";

import { PRODUCT_TYPE_COLORS } from "@/constants/productTypeColors";
import RatingButtons from "@/app/[locale]/(protected)/(profile)/profile/[userId]/memo-space/components/RatingButtons/RatingButtons";
import useContainer from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/components/MeaningDialog/useContainer";
import CardBack from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flashcards/components/CardBack/CardBack";
import { FlashcardTypeIcon } from "@/components/icons/productTypeIcons";
import type { TCard } from "@/hooks/global-data-fetching/useMyFlashcards";
import { ActionIcon, Modal, Text, Tooltip } from "@mantine/core";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  /** Card to show; `null` closes the dialog. */
  card: TCard | null;
  onClose: () => void;
  /** Re-centres the map on the card shown. */
  onOpenMap: (cardId: string) => void;
}

/**
 * The answer side of a card (word, meaning, practice - the same `CardBack`
 * the flashcard dialog reveals), opened from a card on the Flash Map, with
 * Again / Hard / Good / Easy to schedule it in Memo Space (keys 1-4). Rating
 * saves, confirms when the card comes back, and closes the dialog.
 */
const MeaningDialog: React.FC<Props> = ({ card, onClose, onOpenMap }) => {
  const t = useTranslations("Profile.FlashMap.Detail");
  const tDialog = useTranslations("Profile.Flashcards.CardDialog");
  const { isMobile, isOpen, rate, openMap } = useContainer({
    card,
    onClose,
    onOpenMap,
  });

  return (
    <Modal.Root
      opened={isOpen}
      onClose={onClose}
      centered
      size={680}
      padding={0}
      radius={isMobile ? 0 : 16}
      fullScreen={isMobile}
      transitionProps={{ transition: "pop", duration: 180 }}
      // see CardDialog: content classes go through `classNames`, not className
      classNames={{
        content:
          "flex! flex-col! overflow-hidden! border! border-gray-100! bg-gray-50! shadow-xl!",
      }}
      styles={{
        content: isMobile
          ? undefined
          : ({
              "--modal-content-height":
                "calc(100dvh - var(--modal-y-offset) * 2)",
            } as React.CSSProperties),
      }}
    >
      <Modal.Overlay />
      <Modal.Content>
        <Modal.Header className="flex! min-h-0! items-center! gap-3! border-b! border-gray-100! bg-surface! px-4! py-3! sm:px-5!">
          <span
            className={`flex! h-10! w-10! shrink-0! items-center! justify-center! rounded-xl! ${PRODUCT_TYPE_COLORS.flashcard.tile}`}
          >
            <FlashcardTypeIcon size={20} weight="duotone" />
          </span>
          <Modal.Title className="min-w-0! flex-1!">
            <Text
              lang="zh"
              size="lg"
              fw={700}
              c="var(--hb-text)"
              lineClamp={1}
              className="leading-snug!"
            >
              {card?.cnWord}
            </Text>
            <Text size="xs" c="gray.6" lineClamp={1}>
              {card?.flashcard?.name ?? tDialog("default_deck_name")}
            </Text>
          </Modal.Title>
          <Modal.CloseButton
            size={32}
            radius="xl"
            aria-label={tDialog("close_card")}
            className="ms-0! shrink-0! bg-gray-50! text-gray-500! hover:bg-gray-100! hover:text-gray-800!"
          />
        </Modal.Header>

        <Modal.Body className="flex! min-h-0! flex-1! flex-col!">
          <div className="flex! min-h-0! flex-1! flex-col! *:min-h-0! *:flex-1!">
            {card && <CardBack key={card.id} card={card} />}
          </div>

          {/* bottom bar: rating (Memo Space) · go to this card's map */}
          <div className="flex! shrink-0! items-center! gap-2! border-t! border-gray-100! bg-surface! px-4! pt-3! pb-[calc(0.75rem+env(safe-area-inset-bottom))]! sm:gap-3! sm:px-5! sm:pb-3!">
            <RatingButtons
              compact
              review={card?.review ?? null}
              onRate={rate}
              className="min-w-0 flex-1 gap-1.5 sm:gap-2"
            />
            <Tooltip label={t("open_map")} withArrow>
              <ActionIcon
                size={44}
                radius="xl"
                aria-label={t("open_map")}
                onClick={openMap}
                className="shrink-0! border! border-gray-100! bg-gray-50! text-gray-600! transition-colors! duration-200! hover:border-hongbao-red-500! hover:bg-hongbao-red-500! hover:text-white!"
              >
                <ArrowRightIcon size={16} weight="bold" />
              </ActionIcon>
            </Tooltip>
          </div>
        </Modal.Body>
      </Modal.Content>
    </Modal.Root>
  );
};

export default MeaningDialog;
