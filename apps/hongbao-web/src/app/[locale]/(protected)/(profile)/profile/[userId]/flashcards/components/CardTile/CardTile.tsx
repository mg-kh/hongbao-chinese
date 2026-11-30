import type { TCard } from "@/hooks/global-data-fetching/useMyFlashcards";
import { Paper, Text } from "@mantine/core";
import React from "react";

interface Props {
  card: TCard;
  onClick: () => void;
}

/**
 * Compact preview in the deck overview grid - tap to open the card in the
 * dialog.
 */
const CardTile: React.FC<Props> = ({ card, onClick }) => (
  <Paper
    component="button"
    type="button"
    onClick={onClick}
    withBorder
    radius="lg"
    className="flex! min-w-0! flex-col! items-center! justify-center! gap-1! overflow-hidden! px-2! py-4! text-center! border-hongbao-cream-300! bg-surface! cursor-pointer! transition-[border-color,box-shadow,transform]! duration-150! ease-out! hover:-translate-y-0.5! hover:border-hongbao-red-200! hover:shadow-sm! focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-hongbao-red-500!"
  >
    <Text
      lang="zh"
      className="w-full! truncate! text-xl! font-bold! leading-tight! text-gray-900! sm:text-2xl!"
    >
      {card.cnWord}
    </Text>
    {card.pinyin && (
      <Text className="w-full! truncate! text-xs! text-gray-500!">
        {card.pinyin}
      </Text>
    )}
  </Paper>
);

export default CardTile;
