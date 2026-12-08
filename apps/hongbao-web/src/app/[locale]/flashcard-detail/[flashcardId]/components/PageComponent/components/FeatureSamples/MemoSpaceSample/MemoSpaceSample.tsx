import {
  CheckCircleIcon,
  FlameIcon,
  TrophyIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";
import { SAMPLE_MEMO_CARD, SAMPLE_MEMO_RATINGS } from "@/app/[locale]/flashcard-detail/[flashcardId]/components/PageComponent/components/FeatureSamples/sampleData";

const styles: Record<
  (typeof SAMPLE_MEMO_RATINGS)[number]["key"],
  { icon: React.ElementType; className: string }
> = {
  again: {
    icon: XCircleIcon,
    className: "bg-red-50! text-red-700! dark:text-night-red!",
  },
  hard: {
    icon: FlameIcon,
    className:
      "bg-hongbao-orange-50! text-hongbao-orange-700! dark:text-night-orange!",
  },
  good: {
    icon: CheckCircleIcon,
    className:
      "bg-hongbao-gold-50! text-hongbao-gold-800! dark:text-night-gold!",
  },
  easy: {
    icon: TrophyIcon,
    className: "bg-green-50! text-green-700! dark:text-night-green!",
  },
};

/** A sample card with Memo Space-style rating buttons; display only. */
const MemoSpaceSample = () => {
  const t = useTranslations("FlashcardDetail.PageComponent.samples");

  return (
    <div className="flex! h-full! flex-col! justify-center! gap-4!">
      <div className="flex! flex-col! items-center! gap-1! rounded-xl! bg-surface! py-5! ring-1! ring-gray-100!">
        <span
          lang="zh"
          className="text-4xl! font-bold! leading-none! text-gray-900!"
        >
          {SAMPLE_MEMO_CARD.word}
        </span>
        <span className="text-sm! text-gray-500!">
          {SAMPLE_MEMO_CARD.pinyin}
        </span>
        <span className="text-sm! text-gray-500!">
          {SAMPLE_MEMO_CARD.meaningEn}
        </span>
      </div>

      <div className="grid! grid-cols-4! gap-2!">
        {SAMPLE_MEMO_RATINGS.map(({ key, interval }) => {
          const { icon: Icon, className } = styles[key];
          return (
            <div
              key={key}
              className={`flex! min-w-0! flex-col! items-center! justify-center! gap-1! rounded-xl! py-3! ${className}`}
            >
              <Icon size={16} weight="fill" />
              <span className="max-w-full! truncate! text-xs! font-bold!">
                {t(`rating_${key}`)}
              </span>
              <span className="text-[10px]! opacity-60! tabular-nums!">
                {interval}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MemoSpaceSample;
