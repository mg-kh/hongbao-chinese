"use client";

import MoleHud from "@/app/[locale]/games/word-mole/components/GameStage/components/MoleHud/MoleHud";
import QuestionCard from "@/app/[locale]/games/word-mole/components/GameStage/components/QuestionCard/QuestionCard";
import useContainer from "@/app/[locale]/games/word-mole/components/GameStage/useContainer";
import type { TMoleResult } from "@/app/[locale]/games/word-mole/components/WordMolePage/useContainer";
import type {
  TMoleSettings,
  TVocab,
} from "@/app/[locale]/games/word-mole/engine/types";
import { Button } from "@mantine/core";
import {
  ArrowCounterClockwiseIcon,
  PlayIcon,
  SignOutIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  vocab: TVocab[];
  settings: TMoleSettings;
  onGameOver: (result: TMoleResult) => void;
  onRestart: () => void;
  onQuit: () => void;
}

const GameStage: React.FC<Props> = ({
  vocab,
  settings,
  onGameOver,
  onRestart,
  onQuit,
}) => {
  const t = useTranslations("Games.WordMole");
  const {
    fieldRef,
    canvasRef,
    countdownRef,
    questionRef,
    scoreRef,
    comboRef,
    comboValueRef,
    levelValueRef,
    timeRef,
    timeValueRef,
    timeBarRef,
    initialClock,
    primaryMeaning,
    otherMeaning,
    otherIsMm,
    paused,
    countdown,
    muted,
    onPointerDown,
    onPointerMove,
    onPointerLeave,
    togglePause,
    toggleMute,
  } = useContainer({ vocab, settings, onGameOver });

  return (
    <div className="mx-auto! flex! h-[calc(100dvh-80px-24px)]! max-h-[900px]! min-h-[560px]! max-w-[760px]! flex-col! gap-2.5! lg:h-[calc(100dvh-80px-40px)]!">
      <MoleHud
        scoreRef={scoreRef}
        comboRef={comboRef}
        comboValueRef={comboValueRef}
        levelValueRef={levelValueRef}
        timeRef={timeRef}
        timeValueRef={timeValueRef}
        timeBarRef={timeBarRef}
        initialClock={initialClock}
        paused={paused}
        muted={muted}
        onTogglePause={togglePause}
        onToggleMute={toggleMute}
      />

      <QuestionCard
        cardRef={questionRef}
        primary={primaryMeaning}
        secondary={otherMeaning}
        secondaryIsMm={otherIsMm}
      />

      {/* ---------- play field ---------- */}
      <div
        ref={fieldRef}
        className="relative! min-h-[300px]! flex-1! overflow-hidden! rounded-[24px]! bg-[#4aa84a]! shadow-[0_24px_60px_-28px_rgba(20,70,25,0.9)]! ring-2! ring-hongbao-gold-300/60!"
      >
        <canvas
          ref={canvasRef}
          aria-label={t("canvas_label")}
          role="img"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
          className="absolute! inset-0! block! h-full! w-full! touch-none! select-none! [@media(pointer:fine)]:cursor-none!"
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
          <div className="absolute! inset-0! z-10! flex! flex-col! items-center! justify-center! gap-3! bg-[#14361a]/85! backdrop-blur-sm!">
            <span className="mb-1! text-3xl! font-extrabold! text-white!">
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
              variant="white"
              color="dark"
              radius="xl"
              leftSection={
                <ArrowCounterClockwiseIcon size={18} weight="bold" />
              }
              onClick={onRestart}
            >
              {t("restart")}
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
    </div>
  );
};

export default GameStage;
