"use client";

import { langTag } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flashcards/langTag";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  cardRef: React.Ref<HTMLDivElement>;
  /** Meaning in the player's language. */
  primary: string;
  /** The other translation, if there is one. */
  secondary: string;
  /** True when `secondary` is the Myanmar meaning. */
  secondaryIsMm: boolean;
}

/** The meaning to shoot for, above the sky. Animated by the stage. */
const QuestionCard: React.FC<Props> = ({
  cardRef,
  primary,
  secondary,
  secondaryIsMm,
}) => {
  const t = useTranslations("Games.WordShooter");

  return (
    <div
      ref={cardRef}
      aria-live="polite"
      className="relative! flex! min-h-[78px]! shrink-0! flex-col! items-center! justify-center! overflow-hidden! rounded-[20px]! bg-gradient-to-b! from-hongbao-red-500! to-hongbao-red-700! px-4! py-2.5! text-center! ring-2! ring-hongbao-gold-300! shadow-[0_14px_30px_-18px_rgba(140,21,21,0.9)]!"
    >
      <span className="text-[10px]! font-bold! uppercase! tracking-[0.2em]! text-hongbao-gold-200!">
        {t("question_label")}
      </span>
      {primary ? (
        <>
          <span
            data-anim
            lang={secondaryIsMm ? "en" : "my"}
            className="line-clamp-2! text-xl! font-extrabold! leading-snug! text-[#fff4d6]! sm:text-2xl!"
          >
            {primary}
          </span>
          {secondary && (
            <span
              data-anim
              className="mt-0.5! flex! max-w-full! items-baseline! gap-1.5! text-sm! text-white/75!"
            >
              <span className={langTag}>{secondaryIsMm ? "MM" : "EN"}</span>
              <span
                lang={secondaryIsMm ? "my" : "en"}
                className="line-clamp-1! leading-relaxed!"
              >
                {secondary}
              </span>
            </span>
          )}
        </>
      ) : (
        <span className="text-lg! font-bold! text-white/70!">
          {t("get_ready")}
        </span>
      )}
    </div>
  );
};

export default QuestionCard;
