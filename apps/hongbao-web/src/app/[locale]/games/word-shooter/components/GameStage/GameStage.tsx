"use client";

import QuestionCard from "@/app/[locale]/games/word-shooter/components/GameStage/components/QuestionCard/QuestionCard";
import ShooterHud from "@/app/[locale]/games/word-shooter/components/GameStage/components/ShooterHud/ShooterHud";
import useContainer from "@/app/[locale]/games/word-shooter/components/GameStage/useContainer";
import type { TShooterResult } from "@/app/[locale]/games/word-shooter/components/WordShooterPage/useContainer";
import type {
  TShooterSettings,
  TVocab,
} from "@/app/[locale]/games/word-shooter/engine/types";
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
  settings: TShooterSettings;
  onGameOver: (result: TShooterResult) => void;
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
  const t = useTranslations("Games.WordShooter");
  const {
    fieldRef,
    canvasRef,
    countdownRef,
    questionRef,
    scoreRef,
    livesRef,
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
    <div className="mx-auto! flex! h-[calc(100dvh-80px-24px)]! max-h-[900px]! min-h-[560px]! max-w-[960px]! flex-col! gap-2.5! lg:h-[calc(100dvh-80px-40px)]!">
      <ShooterHud
        scoreRef={scoreRef}
        livesRef={livesRef}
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

      {/* ---------- sky ---------- */}
      <div
        ref={fieldRef}
        className="relative! min-h-[300px]! flex-1! overflow-hidden! rounded-[24px]! bg-[#9fd8ff]! shadow-[0_24px_60px_-28px_rgba(13,43,77,0.9)]! ring-2! ring-hongbao-gold-300/60!"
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

        {/* combo streak, over the sky */}
        <div
          ref={comboRef}
          className="pointer-events-none! invisible absolute! left-3! top-3! origin-left! rounded-full! bg-gradient-to-r! from-hongbao-gold-300! to-hongbao-orange-400! px-3! py-1! text-sm! font-extrabold! whitespace-nowrap! text-hongbao-red-800! opacity-0 shadow-[0_0_18px_rgba(255,208,77,0.6)]!"
        >
          {t("combo")} <span ref={comboValueRef}>×0</span>
        </div>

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
          <div className="absolute! inset-0! z-10! flex! flex-col! items-center! justify-center! gap-3! bg-[#0d2b4d]/85! backdrop-blur-sm!">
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
