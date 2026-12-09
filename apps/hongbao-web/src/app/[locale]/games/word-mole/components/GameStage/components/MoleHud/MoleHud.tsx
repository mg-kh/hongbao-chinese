"use client";

import { ActionIcon, Tooltip } from "@mantine/core";
import {
  PauseIcon,
  PlayIcon,
  SpeakerHighIcon,
  SpeakerSlashIcon,
  TimerIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  /** Score, combo, level and time are written into these by the game loop. */
  scoreRef: React.Ref<HTMLSpanElement>;
  comboRef: React.Ref<HTMLDivElement>;
  comboValueRef: React.Ref<HTMLSpanElement>;
  levelValueRef: React.Ref<HTMLSpanElement>;
  timeRef: React.Ref<HTMLDivElement>;
  timeValueRef: React.Ref<HTMLSpanElement>;
  timeBarRef: React.Ref<HTMLDivElement>;
  initialClock: string;
  paused: boolean;
  muted: boolean;
  onTogglePause: () => void;
  onToggleMute: () => void;
}

const chip =
  "rounded-2xl! bg-[#1d3b1f]! px-3! py-1! ring-1! ring-white/10! text-[#fff4d6]!";
const chipLabel =
  "block! text-[10px]! font-bold! uppercase! tracking-[0.16em]! text-hongbao-gold-200/80!";

/**
 * Score bar over the field. Its numbers never come from props: the stage
 * writes them straight into the DOM, so a score change costs no re-render.
 */
const MoleHud: React.FC<Props> = ({
  scoreRef,
  comboRef,
  comboValueRef,
  levelValueRef,
  timeRef,
  timeValueRef,
  timeBarRef,
  initialClock,
  paused,
  muted,
  onTogglePause,
  onToggleMute,
}) => {
  const t = useTranslations("Games.WordMole");

  return (
    <div className="shrink-0!">
      <div className="flex! items-center! justify-between! gap-2!">
        <div className="flex! items-center! gap-1.5! sm:gap-2!">
          <div className={chip}>
            <span className={chipLabel}>{t("score")}</span>
            <span
              ref={scoreRef}
              className="block! min-w-[3ch]! text-xl! font-extrabold! tabular-nums! leading-tight! sm:text-2xl!"
            >
              0
            </span>
          </div>
          <div className={chip}>
            <span className={chipLabel}>{t("level")}</span>
            <span
              ref={levelValueRef}
              className="block! text-xl! font-extrabold! tabular-nums! leading-tight! sm:text-2xl!"
            >
              1
            </span>
          </div>
          <div
            ref={comboRef}
            className="invisible w-fit! origin-left! rounded-full! bg-gradient-to-r! from-hongbao-gold-300! to-hongbao-orange-400! px-3! py-1! text-sm! font-extrabold! whitespace-nowrap! text-hongbao-red-800! opacity-0 shadow-[0_0_18px_rgba(255,208,77,0.6)]!"
          >
            {t("combo")} <span ref={comboValueRef}>×0</span>
          </div>
        </div>

        <div className="flex! items-center! gap-1.5!">
          <div
            ref={timeRef}
            role="timer"
            aria-label={t("time_left")}
            data-hurry="false"
            className="flex! items-center! gap-1! rounded-full! bg-[#1d3b1f]! px-3! py-1.5! text-sm! font-bold! tabular-nums! text-[#fff4d6]! ring-1! ring-white/10! transition-colors! duration-300! data-[hurry=true]:bg-hongbao-red-500! data-[hurry=true]:ring-hongbao-red-300!"
          >
            <TimerIcon size={16} weight="fill" />
            <span ref={timeValueRef}>{initialClock}</span>
          </div>
          <Tooltip label={muted ? t("unmute") : t("mute")} withArrow>
            <ActionIcon
              variant="filled"
              radius="xl"
              size="lg"
              aria-label={muted ? t("unmute") : t("mute")}
              onClick={onToggleMute}
              className="bg-[#1d3b1f]! text-white! hover:bg-[#2a522c]!"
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
              variant="filled"
              radius="xl"
              size="lg"
              aria-label={paused ? t("resume") : t("pause")}
              onClick={onTogglePause}
              className="bg-[#1d3b1f]! text-white! hover:bg-[#2a522c]!"
            >
              {paused ? (
                <PlayIcon size={18} weight="fill" />
              ) : (
                <PauseIcon size={18} weight="fill" />
              )}
            </ActionIcon>
          </Tooltip>
        </div>
      </div>

      {/* time left, as a draining bar */}
      <div className="mt-2! h-1.5! overflow-hidden! rounded-full! bg-gray-200! dark:bg-white/10!">
        <div
          ref={timeBarRef}
          className="h-full! origin-left! rounded-full! bg-gradient-to-r! from-hongbao-gold-300! to-hongbao-red-500!"
        />
      </div>
    </div>
  );
};

export default MoleHud;
