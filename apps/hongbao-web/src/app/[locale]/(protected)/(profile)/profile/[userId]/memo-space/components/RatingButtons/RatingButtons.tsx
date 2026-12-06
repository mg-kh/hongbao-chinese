"use client";

import { formatInterval } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/memo-space/review";
import type { TCardReview } from "@/hooks/global-data-fetching/useMyFlashcards";
import { cn } from "@/utils/cn";
import {
  CARD_REVIEW_RATINGS,
  newCardSchedule,
  nextReviewInterval,
  type TCardReviewRating,
} from "@repo/shared";
import {
  CheckCircleIcon,
  FlameIcon,
  TrophyIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

const styles: Record<
  TCardReviewRating,
  { icon: React.ElementType; className: string }
> = {
  again: {
    icon: XCircleIcon,
    className:
      "bg-red-50! text-red-700! dark:text-night-red! hover:bg-red-100!",
  },
  hard: {
    icon: FlameIcon,
    className:
      "bg-hongbao-orange-50! text-hongbao-orange-700! dark:text-night-orange! hover:bg-hongbao-orange-100!",
  },
  good: {
    icon: CheckCircleIcon,
    className:
      "bg-hongbao-gold-50! text-hongbao-gold-800! dark:text-night-gold! hover:bg-hongbao-gold-100!",
  },
  easy: {
    icon: TrophyIcon,
    className:
      "bg-green-50! text-green-700! dark:text-night-green! hover:bg-green-100!",
  },
};

interface Props {
  /** The card's saved review state; `null` for a new card. */
  review: TCardReview | null;
  onRate: (rating: TCardReviewRating) => void;
  disabled?: boolean;
  /** Smaller buttons with no icon, for the flashcard dialog's bottom bar. */
  compact?: boolean;
  className?: string;
}

/**
 * Again / Hard / Good / Easy, each showing when the card would appear again
 * (computed with the same scheduler the API saves with). Keys 1-4.
 */
const RatingButtons: React.FC<Props> = ({
  review,
  onRate,
  disabled,
  compact,
  className,
}) => {
  const t = useTranslations("Profile.MemoSpace");
  const schedule = review ?? newCardSchedule();

  return (
    <div className={cn("grid grid-cols-4 gap-2", className)}>
      {CARD_REVIEW_RATINGS.map((rating, i) => {
        const { icon: Icon, className: tone } = styles[rating];
        return (
          <button
            key={rating}
            type="button"
            disabled={disabled}
            aria-keyshortcuts={String(i + 1)}
            onClick={() => onRate(rating)}
            className={cn(
              "flex! min-w-0! flex-col! items-center! justify-center! rounded-xl! transition-colors! duration-150! ease-out! cursor-pointer! active:scale-[0.98]! disabled:cursor-not-allowed! disabled:opacity-60!",
              compact ? "h-11! gap-0!" : "gap-1! py-3! sm:rounded-2xl!",
              tone,
            )}
          >
            {!compact && <Icon size={16} weight="fill" />}
            <span className="max-w-full! truncate! text-xs! font-bold!">
              {t(`ratings.${rating}`)}
            </span>
            <span className="text-[10px]! opacity-60! tabular-nums!">
              {formatInterval(
                nextReviewInterval(schedule, rating),
                (key, values) => t(`interval.${key}`, values),
              )}
              {!compact && ` · ${i + 1}`}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default RatingButtons;
