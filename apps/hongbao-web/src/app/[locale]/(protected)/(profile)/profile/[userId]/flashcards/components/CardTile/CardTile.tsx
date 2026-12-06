import type { TCard } from "@/hooks/global-data-fetching/useMyFlashcards";
import { cn } from "@/utils/cn";
import { Paper, Text } from "@mantine/core";
import { BrainIcon, CheckCircleIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  card: TCard;
  onClick: () => void;
  /** Already reviewed in this Memo Space session: dimmed with a check. */
  done?: boolean;
  /** Rated before and due for review in Memo Space now. */
  due?: boolean;
}

/**
 * Compact preview in the deck overview grid - tap to open the card in the
 * dialog.
 */
const CardTile: React.FC<Props> = ({ card, onClick, done, due }) => {
  const t = useTranslations("Profile.Flashcards.CardTile");

  return (
    <Paper
      component="button"
      type="button"
      onClick={onClick}
      withBorder
      radius="lg"
      className={cn(
        "relative! flex! min-w-0! flex-col! items-center! justify-center! gap-1! overflow-hidden! px-2! py-4! text-center! border-hongbao-cream-300! bg-surface! cursor-pointer! transition-[border-color,box-shadow,transform]! duration-150! ease-out! hover:-translate-y-0.5! hover:border-hongbao-red-200! hover:shadow-sm! focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-hongbao-red-500!",
        done && "opacity-55! hover:opacity-100!",
      )}
    >
      {due && !done && (
        <span
          role="img"
          aria-label={t("due")}
          title={t("due")}
          className="absolute! top-1.5! right-1.5! flex! h-5! w-5! items-center! justify-center! rounded-full! bg-hongbao-orange-50! text-hongbao-orange-600! dark:text-night-orange!"
        >
          <BrainIcon size={12} weight="fill" />
        </span>
      )}
      {done && (
        <CheckCircleIcon
          size={16}
          weight="fill"
          className="absolute! top-1.5! right-1.5! text-green-600! dark:text-night-green!"
        />
      )}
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
};

export default CardTile;
