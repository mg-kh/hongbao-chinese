"use client";

import AudioPlayerCard from "@/components/AudioPlayerCard/AudioPlayerCard";
import MiniAudioPlayer from "@/app/[locale]/blogs/[slug]/components/ArticleAudioPlayer/components/MiniAudioPlayer/MiniAudioPlayer";
import { useTranslations } from "next-intl";
import React from "react";
import useContainer from "@/app/[locale]/blogs/[slug]/components/ArticleAudioPlayer/useContainer";

interface Props {
  src: string;
}

/**
 * "Listen to this article" player. Sits right under the byline so readers see
 * the audio option before they commit to scrolling; once playback has started
 * and the card scrolls away, the same card docks to the bottom of the screen.
 */
const ArticleAudioPlayer: React.FC<Props> = ({ src }) => {
  const t = useTranslations("Blogs.DetailPage");
  const {
    audioRef,
    cardRef,
    isPlaying,
    currentTime,
    duration,
    rate,
    hasStarted,
    showMiniPlayer,
    dismissMini,
    togglePlay,
    seek,
    skip,
    cycleRate,
  } = useContainer();

  const controls = {
    label: t("listen"),
    isPlaying,
    currentTime,
    duration,
    rate,
    onTogglePlay: togglePlay,
    onSeek: seek,
    onSkip: skip,
    onCycleRate: cycleRate,
  };

  return (
    <>
      <audio ref={audioRef} src={src} preload="metadata" />
      <AudioPlayerCard ref={cardRef} {...controls} />
      {/* Mounted only once playback has started: until then it can never
          show, and it would re-render on every `timeupdate` for nothing. */}
      {hasStarted && (
        <MiniAudioPlayer
          visible={showMiniPlayer}
          onClose={dismissMini}
          {...controls}
        />
      )}
    </>
  );
};

export default ArticleAudioPlayer;
