"use client";

import ChoiceButtons from "@/app/[locale]/games/word-defense/components/GameStage/components/ChoiceButtons/ChoiceButtons";
import GameHud from "@/app/[locale]/games/word-defense/components/GameStage/components/GameHud/GameHud";
import LearningFeedback from "@/app/[locale]/games/word-defense/components/GameStage/components/LearningFeedback/LearningFeedback";
import useContainer from "@/app/[locale]/games/word-defense/components/GameStage/useContainer";
import type { TGameResult } from "@/app/[locale]/games/word-defense/components/WordDefensePage/useContainer";
import type {
  TGameSettings,
  TVocab,
} from "@/app/[locale]/games/word-defense/engine/types";
import { Button } from "@mantine/core";
import { PlayIcon, SignOutIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  vocab: TVocab[];
  settings: TGameSettings;
  onGameOver: (result: TGameResult) => void;
  onQuit: () => void;
}

const GameStage: React.FC<Props> = ({
  vocab,
  settings,
  onGameOver,
  onQuit,
}) => {
  const t = useTranslations("Games.WordDefense");
  const {
    fieldRef,
    canvasRef,
    countdownRef,
    scoreRef,
    comboRef,
    comboValueRef,
    livesRef,
    timeRef,
    timeValueRef,
    cooldownValueRef,
    cooldownBarRef,
    coolingDown,
    timed,
    initialClock,
    round,
    wrongPicks,
    revealed,
    feedback,
    paused,
    countdown,
    muted,
    answer,
    togglePause,
    toggleMute,
    setChoiceRef,
  } = useContainer({ vocab, settings, onGameOver });

  return (
    <div className="mx-auto! flex! h-[calc(100dvh-80px-24px)]! max-h-[860px]! min-h-[560px]! max-w-[1100px]! flex-col! gap-3! lg:h-[calc(100dvh-80px-40px)]! lg:flex-row! lg:gap-5!">
      {/* ---------- play field ---------- */}
      <div
        ref={fieldRef}
        className="relative! min-h-[260px]! flex-1! overflow-hidden! rounded-[24px]! bg-[#1a0607]! shadow-[0_24px_60px_-28px_rgba(61,15,15,0.9)]! ring-1! ring-hongbao-gold-300/25!"
      >
        <canvas
          ref={canvasRef}
          aria-label={t("canvas_label")}
          role="img"
          className="absolute! inset-0! block! h-full! w-full! touch-none!"
        />

        <GameHud
          scoreRef={scoreRef}
          comboRef={comboRef}
          comboValueRef={comboValueRef}
          livesRef={livesRef}
          timeRef={timeRef}
          timeValueRef={timeValueRef}
          timed={timed}
          initialClock={initialClock}
          paused={paused}
          muted={muted}
          onTogglePause={togglePause}
          onToggleMute={toggleMute}
        />

        {countdown !== null && (
          <div className="absolute! inset-0! flex! items-center! justify-center! bg-black/25!">
            <div
              ref={countdownRef}
              key={countdown}
              className="text-8xl! font-extrabold! text-hongbao-gold-300! [text-shadow:0_6px_30px_rgba(245,34,45,0.9)]!"
            >
              {countdown}
            </div>
          </div>
        )}

        {paused && (
          <div className="absolute! inset-0! z-10! flex! flex-col! items-center! justify-center! gap-4! bg-[#1a0607]/80! backdrop-blur-sm!">
            <span className="text-3xl! font-extrabold! text-white!">
              {t("paused")}
            </span>
            <Button
              size="md"
              radius="xl"
              color="hongbao-gold"
              leftSection={<PlayIcon size={18} weight="fill" />}
              onClick={togglePause}
              className="text-hongbao-red-800!"
              styles={{ label: { fontWeight: 800 } }}
            >
              {t("resume")}
            </Button>
            <Button
              variant="subtle"
              color="gray"
              radius="xl"
              leftSection={<SignOutIcon size={18} />}
              onClick={onQuit}
              className="text-white/80! hover:bg-white/10!"
            >
              {t("quit")}
            </Button>
          </div>
        )}
      </div>

      {/* ---------- answers ---------- */}
      <div className="flex! shrink-0! flex-col! gap-2.5! lg:w-[360px]! lg:gap-4!">
        <LearningFeedback feedback={feedback} />
        <ChoiceButtons
          round={round}
          wrongPicks={wrongPicks}
          revealed={revealed}
          disabled={paused || countdown !== null}
          coolingDown={coolingDown}
          cooldownValueRef={cooldownValueRef}
          cooldownBarRef={cooldownBarRef}
          onAnswer={answer}
          setChoiceRef={setChoiceRef}
        />
      </div>
    </div>
  );
};

export default GameStage;
