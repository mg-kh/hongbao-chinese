import type { TCard } from "@/hooks/global-data-fetching/useMyFlashcards";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils/cn";
import { Paper, Text } from "@mantine/core";
import { BrainIcon, CheckCircleIcon, GraphIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React, { memo } from "react";

interface Props {
  card: TCard;
  /** Position passed back to `onClick`. */
  index?: number;
  /**
   * Called with `index`. Takes it rather than being a per-tile closure, so a
   * stable handler (e.g. a state setter) lets memo skip unchanged tiles.
   * Omit (with `href`) for a read-only tile (no hover, not focusable).
   */
  onClick?: (index: number) => void;
  /** Makes the tile a link instead of a button. */
  href?: string;
  /** Already reviewed in this Memo Space session: dimmed with a check. */
  done?: boolean;
  /** Rated before and due for review in Memo Space now. */
  due?: boolean;
  /**
   * "map": white tile with orange accents (as in My Purchases, duotone
   * icon) with a mind-map graphic behind the word - used on Flash Map.
   */
  variant?: "default" | "map";
}

/**
 * Compact preview in the deck overview grid - tap to open the card in the
 * dialog.
 */
const CardTile: React.FC<Props> = ({
  card,
  index = 0,
  onClick,
  href,
  done,
  due,
  variant = "default",
}) => {
  const t = useTranslations("Profile.Flashcards.CardTile");
  const interactive = !!onClick || !!href;
  const isMap = variant === "map";

  const className = cn(
    "relative! flex! min-w-0! no-underline! flex-col! items-center! justify-center! gap-1! overflow-hidden! px-2! py-4! text-center!",
    isMap
      ? "border-hongbao-orange-100! bg-surface!"
      : "border-hongbao-cream-300! bg-surface!",
    interactive &&
      "cursor-pointer! transition-[border-color,box-shadow,transform]! duration-150! ease-out! hover:-translate-y-0.5! hover:border-hongbao-red-200! hover:shadow-sm! focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-hongbao-red-500!",
    done && "opacity-55! hover:opacity-100!",
  );
  const content = (
    <>
      {isMap && (
        <GraphIcon
          aria-hidden
          size={72}
          weight="duotone"
          className="pointer-events-none! absolute! -right-3! -bottom-3! text-hongbao-orange-600! opacity-15! dark:text-night-orange!"
        />
      )}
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
        className="relative! w-full! truncate! text-xl! font-bold! leading-tight! text-gray-900! sm:text-2xl!"
      >
        {card.cnWord}
      </Text>
      {card.pinyin && (
        <Text
          className={cn(
            "relative! w-full! truncate! text-xs!",
            isMap ? "text-hongbao-orange-700!" : "text-gray-500!",
          )}
        >
          {card.pinyin}
        </Text>
      )}
    </>
  );

  if (href)
    return (
      <Paper
        component={Link}
        href={href}
        withBorder
        radius="lg"
        className={className}
      >
        {content}
      </Paper>
    );
  if (onClick)
    return (
      <Paper
        component="button"
        type="button"
        onClick={() => onClick(index)}
        withBorder
        radius="lg"
        className={className}
      >
        {content}
      </Paper>
    );
  return (
    <Paper withBorder radius="lg" className={className}>
      {content}
    </Paper>
  );
};

export default memo(CardTile);
