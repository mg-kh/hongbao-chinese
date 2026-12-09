import { langTag } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flashcards/langTag";
import React from "react";

interface Props {
  en: string;
  mm: string;
  /** "md" for answer buttons, "sm" for the feedback and review lists. */
  size?: "sm" | "md";
}

/**
 * A word's English and Myanmar meanings on two tagged lines, the same
 * EN / MM tags the flashcards use. A missing translation is skipped.
 */
const BilingualMeaning: React.FC<Props> = ({ en, mm, size = "sm" }) => {
  const enText =
    size === "md"
      ? "text-sm! font-semibold! text-gray-800! sm:text-[15px]!"
      : "text-sm! text-gray-700!";
  const mmText =
    size === "md"
      ? "text-[13px]! font-medium! text-gray-600! sm:text-sm!"
      : "text-[13px]! text-gray-600!";

  return (
    <span className="flex! min-w-0! flex-col! gap-0.5!">
      {en && (
        <span className="flex! items-baseline! gap-1.5!">
          <span className={langTag}>EN</span>
          <span className={`line-clamp-1! leading-snug! ${enText}`}>{en}</span>
        </span>
      )}
      {mm && (
        <span className="flex! items-baseline! gap-1.5!">
          <span className={langTag}>MM</span>
          <span
            lang="my"
            className={`line-clamp-1! leading-relaxed! ${mmText}`}
          >
            {mm}
          </span>
        </span>
      )}
    </span>
  );
};

export default BilingualMeaning;
