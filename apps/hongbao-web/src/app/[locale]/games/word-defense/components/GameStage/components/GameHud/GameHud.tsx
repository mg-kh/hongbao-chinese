"use client";

import { MAX_LIVES } from "@/app/[locale]/games/word-defense/engine/GameEngine";
import { ActionIcon, Tooltip } from "@mantine/core";
import {
  HeartIcon,
  TimerIcon,
  PauseIcon,
  PlayIcon,
  SpeakerHighIcon,
  SpeakerSlashIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  /** Score, combo, time and lives are written into these by the game loop. */
  scoreRef: React.Ref<HTMLSpanElement>;
  comboRef: React.Ref<HTMLDivElement>;
  comboValueRef: React.Ref<HTMLSpanElement>;
  livesRef: React.Ref<HTMLDivElement>;
  timeRef: React.Ref<HTMLDivElement>;
  timeValueRef: React.Ref<HTMLSpanElement>;
  /** Show the countdown clock (timed runs only). */
  timed: boolean;
  initialClock: string;
  paused: boolean;
  muted: boolean;
  onTogglePause: () => void;
  onToggleMute: () => void;
}

/**
 * Overlay on the play field. Its numbers never come from props: the stage
 * writes them straight into the DOM, so a score change costs no re-render.
 */
const GameHud: React.FC<Props> = ({
  scoreRef,
  comboRef,
  comboValueRef,
  livesRef,
  timeRef,
  timeValueRef,
  timed,
  initialClock,
  paused,
  muted,
  onTogglePause,
  onToggleMute,
}) => {
  const t = useTranslations("Games.WordDefense");

  return (
    <div className="pointer-events-none! absolute! inset-x-0! top-0! z-[5]! flex! items-start! justify-between! gap-2! p-3! sm:p-4!">
      <div className="flex! flex-col! gap-1.5!">
        <div className="rounded-2xl! bg-black/35! px-3! py-1.5! ring-1! ring-white/10! backdrop-blur-sm!">
          <div className="text-[10px]! font-bold! uppercase! tracking-[0.18em]! text-hongbao-gold-200/80!">
            {t("score")}
          </div>
          <span
            ref={scoreRef}
            className="block! min-w-[4ch]! text-2xl! font-extrabold! tabular-nums! leading-tight! text-[#fff4d6]! sm:text-3xl!"
          >
            0
          </span>
        </div>
        <div
          ref={comboRef}
          className="invisible w-fit! origin-left! rounded-full! bg-gradient-to-r! from-hongbao-gold-300! to-hongbao-orange-400! px-3! py-0.5! text-sm! font-extrabold! text-hongbao-red-800! opacity-0 shadow-[0_0_18px_rgba(255,208,77,0.6)]!"
        >
          {t("combo")} <span ref={comboValueRef}>×0</span>
        </div>
      </div>

      <div className="flex! flex-col! items-end! gap-2!">
        <div className="flex! items-center! gap-1.5!">
          {timed && (
            <div
              ref={timeRef}
              role="timer"
              aria-label={t("time_left")}
              data-hurry="false"
              className="flex! items-center! gap-1! rounded-full! bg-black/35! px-3! py-1! text-xs! font-bold! tabular-nums! text-[#fff4d6]! ring-1! ring-white/10! backdrop-blur-sm! transition-colors! duration-300! data-[hurry=true]:bg-hongbao-red-500! data-[hurry=true]:ring-hongbao-red-300!"
            >
              <TimerIcon size={14} weight="fill" />
              <span ref={timeValueRef}>{initialClock}</span>
            </div>
          )}
          <Tooltip label={muted ? t("unmute") : t("mute")} withArrow>
            <ActionIcon
              variant="subtle"
              radius="xl"
              size="lg"
              aria-label={muted ? t("unmute") : t("mute")}
              onClick={onToggleMute}
              className="pointer-events-auto! bg-black/35! text-white! hover:bg-black/50!"
            >
              {muted ? (
                <SpeakerSlashIcon size={18} />
              ) : (
                <SpeakerHighIcon size={18} />
              )}
            </ActionIcon>
          </Tooltip>
          <Tooltip label={paused ? t("resume") : t("pause")} withArrow>
            <ActionIcon
              variant="subtle"
              radius="xl"
              size="lg"
              aria-label={paused ? t("resume") : t("pause")}
              onClick={onTogglePause}
              className="pointer-events-auto! bg-black/35! text-white! hover:bg-black/50!"
            >
              {paused ? (
                <PlayIcon size={18} weight="fill" />
              ) : (
                <PauseIcon size={18} weight="fill" />
              )}
            </ActionIcon>
          </Tooltip>
        </div>
        <div ref={livesRef} aria-label={t("lives")} className="flex! gap-0.5!">
          {Array.from({ length: MAX_LIVES }, (_, i) => (
            <span
              key={i}
              data-alive="true"
              className="text-hongbao-red-400! transition-[color,opacity]! duration-300! data-[alive=false]:text-white/25! [filter:drop-shadow(0_0_6px_rgba(245,34,45,0.7))]! data-[alive=false]:[filter:none]!"
            >
              <HeartIcon size={20} weight="fill" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GameHud;
