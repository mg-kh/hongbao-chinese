"use client";

import AudioPlayerCard from "@/app/[locale]/blogs/[slug]/components/ArticleAudioPlayer/components/AudioPlayerCard/AudioPlayerCard";
import MiniAudioPlayer from "@/app/[locale]/blogs/[slug]/components/ArticleAudioPlayer/components/MiniAudioPlayer/MiniAudioPlayer";
import React from "react";
import useContainer from "./useContainer";

interface Props {
  src: string;
}

/**
 * "Listen to this article" player. Sits right under the byline so readers see
 * the audio option before they commit to scrolling; once playback has started
 * and the card scrolls away, the same card docks to the bottom of the screen.
 */
const ArticleAudioPlayer: React.FC<Props> = ({ src }) => {
  const {
    audioRef,
    cardRef,
    isPlaying,
    currentTime,
    duration,
    rate,
    showMiniPlayer,
    dismissMini,
    togglePlay,
    seek,
    skip,
    cycleRate,
  } = useContainer();

  const controls = {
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
      <MiniAudioPlayer
        visible={showMiniPlayer}
        onClose={dismissMini}
        {...controls}
      />
    </>
  );
};

export default ArticleAudioPlayer;
