"use client";

import { formatAudioTime } from "@/utils/formatAudioTime";
import { ActionIcon, Slider, Text, UnstyledButton } from "@mantine/core";
import {
  ArrowClockwiseIcon,
  ArrowCounterClockwiseIcon,
  HeadphonesIcon,
  PauseIcon,
  PlayIcon,
  XIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  ref?: React.Ref<HTMLDivElement>;
  /** Heading next to the headphones icon, e.g. "Listen to this article". */
  label: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  rate: number;
  onTogglePlay: () => void;
  onSeek: (value: number) => void;
  /** Omit to hide the ±15s skip buttons (e.g. exams). */
  onSkip?: (delta: number) => void;
  /** Omit to hide the speed chip (e.g. exams with fixed playback speed). */
  onCycleRate?: () => void;
  /** Shows a close button in the header row (docked mini player). */
  onClose?: () => void;
  /** Docked variant: solid surface + stronger shadow so it reads over text. */
  floating?: boolean;
  /** -1 removes the controls from tab order (e.g. while hidden). */
  tabIndex?: number;
}

/**
 * Shared audio player card: round play button, label + speed chip,
 * seek bar, elapsed / skip / remaining row. Used by the blog article player
 * (inline and, with `floating`, docked) and the mock test listening parts.
 */
const AudioPlayerCard: React.FC<Props> = ({
  ref,
  label,
  isPlaying,
  currentTime,
  duration,
  rate,
  onTogglePlay,
  onSeek,
  onSkip,
  onCycleRate,
  onClose,
  floating = false,
  tabIndex,
}) => {
  const t = useTranslations("Shared.AudioPlayer");
  const remaining = Math.max(duration - currentTime, 0);

  const surface = floating
    ? "bg-surface/95! backdrop-blur-md! shadow-[0_18px_44px_-16px_rgba(122,31,31,0.45)]! dark:shadow-[0_18px_44px_-16px_rgba(0,0,0,0.85)]!"
    : "bg-white/70! backdrop-blur-sm! shadow-[0_12px_32px_-22px_rgba(122,31,31,0.45)]! dark:bg-white/[0.04]! dark:shadow-none!";

  return (
    <div
      ref={ref}
      className={`rounded-2xl! border! border-hongbao-gold-200/80! p-3! sm:p-4! dark:border-white/10! ${surface}`}
    >
      <div className="flex! items-center! gap-3.5!">
        <ActionIcon
          onClick={onTogglePlay}
          aria-label={isPlaying ? t("pause") : t("play")}
          size={52}
          radius="xl"
          color="hongbao-red"
          tabIndex={tabIndex}
          className="shrink-0! shadow-[0_8px_20px_-8px_rgba(196,30,58,0.6)]!"
        >
          {isPlaying ? (
            <PauseIcon size={22} weight="fill" />
          ) : (
            <PlayIcon size={22} weight="fill" className="translate-x-[1px]" />
          )}
        </ActionIcon>

        <div className="min-w-0! flex-1!">
          <div className="mb-1.5! flex! items-center! justify-between! gap-2!">
            <div className="flex! min-w-0! items-center! gap-1.5!">
              <HeadphonesIcon
                size={15}
                className="shrink-0! text-hongbao-red-600! dark:text-night-red!"
              />
              <Text size="sm" fw={600} truncate className="text-gray-900!">
                {label}
              </Text>
            </div>
            <div className="flex! shrink-0! items-center! gap-1!">
              {onCycleRate && (
                <UnstyledButton
                  onClick={onCycleRate}
                  aria-label={t("speed")}
                  tabIndex={tabIndex}
                  className="rounded-full! border! border-hongbao-gold-300! px-2.5! py-1! text-xs! font-semibold! tabular-nums! text-hongbao-gold-800! transition-colors! hover:bg-hongbao-gold-100/60! dark:border-white/15! dark:text-night-gold! dark:hover:bg-white/5!"
                >
                  {rate}×
                </UnstyledButton>
              )}
              {onClose && (
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  size="sm"
                  radius="xl"
                  onClick={onClose}
                  aria-label={t("close")}
                  tabIndex={tabIndex}
                >
                  <XIcon size={14} weight="bold" />
                </ActionIcon>
              )}
            </div>
          </div>

          <Slider
            value={currentTime}
            max={duration || 1}
            step={0.1}
            onChange={onSeek}
            label={null}
            size="sm"
            color="hongbao-red"
            disabled={!duration}
            aria-label={t("seek")}
            thumbSize={12}
            thumbProps={{ tabIndex }}
          />

          <div className="mt-1.5! flex! items-center! justify-between!">
            <Text className="text-[0.7rem]! tabular-nums! text-gray-500!">
              {formatAudioTime(currentTime)}
            </Text>
            {onSkip && (
              <div className="flex! items-center! gap-0.5!">
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  size="sm"
                  radius="xl"
                  onClick={() => onSkip(-15)}
                  aria-label={t("back")}
                  tabIndex={tabIndex}
                >
                  <ArrowCounterClockwiseIcon size={14} />
                </ActionIcon>
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  size="sm"
                  radius="xl"
                  onClick={() => onSkip(15)}
                  aria-label={t("forward")}
                  tabIndex={tabIndex}
                >
                  <ArrowClockwiseIcon size={14} />
                </ActionIcon>
              </div>
            )}
            <Text className="text-[0.7rem]! tabular-nums! text-gray-500!">
              -{formatAudioTime(remaining)}
            </Text>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AudioPlayerCard;
