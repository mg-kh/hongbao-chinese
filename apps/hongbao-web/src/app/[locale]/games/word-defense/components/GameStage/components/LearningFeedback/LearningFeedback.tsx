"use client";

import ToneWord from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flashcards/components/ToneWord/ToneWord";
import BilingualMeaning from "@/app/[locale]/games/word-defense/components/BilingualMeaning/BilingualMeaning";
import type { TFeedback } from "@/app/[locale]/games/word-defense/components/GameStage/useContainer";
import { CheckCircleIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  feedback: TFeedback | null;
}

/** The last word answered or lost, with its pinyin and meaning. */
const LearningFeedback: React.FC<Props> = ({ feedback }) => {
  const t = useTranslations("Games.WordDefense");

  if (!feedback) {
    return (
      <div className="flex! min-h-[60px]! items-center! rounded-2xl! border! border-dashed! border-gray-300! px-4! text-sm! text-gray-500! lg:min-h-[110px]!">
        {t("feedback_empty")}
      </div>
    );
  }

  const correct = feedback.result === "correct";

  return (
    <div
      key={`${feedback.word.id}-${feedback.result}`}
      aria-live="polite"
      className={`hb-wd-feedback flex! min-h-[60px]! items-center! gap-3! rounded-2xl! border! px-3! py-2! lg:min-h-[110px]! lg:flex-col! lg:items-start! lg:gap-1.5! lg:p-4! ${
        correct
          ? "border-emerald-200! bg-emerald-50/80! dark:border-emerald-900! dark:bg-emerald-950/30!"
          : "border-red-200! bg-red-50/80! dark:border-red-900! dark:bg-red-950/30!"
      }`}
    >
      <span
        className={`flex! items-center! gap-1! text-[11px]! font-bold! uppercase! tracking-[0.12em]! ${
          correct ? "text-emerald-600!" : "text-red-600!"
        } max-lg:sr-only!`}
      >
        {correct ? (
          <CheckCircleIcon size={14} weight="fill" />
        ) : (
          <WarningCircleIcon size={14} weight="fill" />
        )}
        {correct ? t("feedback_correct") : t("feedback_missed")}
      </span>
      <span className="shrink-0! lg:hidden!">
        {correct ? (
          <CheckCircleIcon
            size={22}
            weight="fill"
            className="text-emerald-500!"
          />
        ) : (
          <WarningCircleIcon
            size={22}
            weight="fill"
            className="text-red-500!"
          />
        )}
      </span>
      <div className="flex! min-w-0! flex-1! flex-wrap! items-baseline! gap-x-3! gap-y-0.5! lg:flex-col! lg:gap-1!">
        <ToneWord
          word={feedback.word.hanzi}
          pinyin={feedback.word.pinyin}
          colorHanzi
          layout="inline"
          hanziClassName="text-2xl! font-bold! text-gray-900! lg:text-3xl!"
          pinyinClassName="text-sm! font-semibold! lg:text-base!"
        />
        <BilingualMeaning
          en={feedback.word.meaningEn}
          mm={feedback.word.meaningMm}
        />
      </div>
    </div>
  );
};

export default LearningFeedback;
