"use client";

import AudioPlayerCard from "@/app/[locale]/blogs/[slug]/components/ArticleAudioPlayer/components/AudioPlayerCard/AudioPlayerCard";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  visible: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  rate: number;
  onTogglePlay: () => void;
  onSeek: (value: number) => void;
  onSkip: (delta: number) => void;
  onCycleRate: () => void;
  onClose: () => void;
}

/**
 * Docked copy of the inline player, shown while the inline card is off
 * screen. Sits above the mobile bottom nav, bottom-center on desktop.
 */
const MiniAudioPlayer: React.FC<Props> = ({ visible, ...cardProps }) => {
  const t = useTranslations("Blogs.DetailPage");

  return (
    <div
      role="region"
      aria-label={t("listen")}
      aria-hidden={!visible}
      className={`fixed! inset-x-3! z-40! mx-auto! max-w-[560px]! bottom-[calc(76px+env(safe-area-inset-bottom))]! lg:bottom-6! transition-all! duration-300! ease-out! ${
        visible
          ? "translate-y-0! opacity-100!"
          : "pointer-events-none! translate-y-6! opacity-0!"
      }`}
    >
      <AudioPlayerCard {...cardProps} floating tabIndex={visible ? 0 : -1} />
    </div>
  );
};

export default MiniAudioPlayer;
