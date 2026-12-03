import { HeadphonesIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

/**
 * Pill pinned to the top-left of a preview card's cover, shown when the post
 * has listening audio. The cover must be `relative`.
 */
const AudioBadge: React.FC = () => {
  const t = useTranslations("Blogs.AudioBadge");

  return (
    <span className="absolute! top-3! left-3! z-10! inline-flex! items-center! gap-1.5! rounded-full! bg-white/90! px-2.5! py-1! text-[0.68rem]! font-semibold! text-hongbao-red-700! shadow-[0_4px_14px_-6px_rgba(0,0,0,0.35)]! backdrop-blur-sm! dark:bg-black/60! dark:text-night-red!">
      <HeadphonesIcon size={12} weight="bold" aria-hidden />
      {t("label")}
    </span>
  );
};

export default AudioBadge;
