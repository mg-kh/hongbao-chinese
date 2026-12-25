"use client";

import BilingualMeaning from "@/app/[locale]/games/word-defense/components/BilingualMeaning/BilingualMeaning";
import { CHOICE_COUNT } from "@/app/[locale]/games/word-defense/engine/GameEngine";
import type { TRound } from "@/app/[locale]/games/word-defense/engine/types";
import { UnstyledButton } from "@mantine/core";
import { CheckIcon, HourglassMediumIcon, XIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  round: TRound | null;
  wrongPicks: number[];
  /** Index of the right answer once the word is hit or lost. */
  revealed: number | null;
  disabled: boolean;
  /** Locked for a moment after a wrong answer. */
  coolingDown: boolean;
  /** The game loop writes "1.95s" and the bar's width into these. */
  cooldownValueRef: React.RefObject<HTMLSpanElement | null>;
  cooldownBarRef: React.RefObject<HTMLDivElement | null>;
  onAnswer: (index: number) => void;
  setChoiceRef: (index: number) => (el: HTMLButtonElement | null) => void;
}

const base =
  "group! relative! flex! w-full! items-center! gap-3! rounded-2xl! border-2! px-3! py-1.5! text-left! transition-[background-color,border-color,transform,box-shadow]! duration-150! ease-out! lg:py-2!";

const ChoiceButtons: React.FC<Props> = ({
  round,
  wrongPicks,
  revealed,
  disabled,
  coolingDown,
  cooldownValueRef,
  cooldownBarRef,
  onAnswer,
  setChoiceRef,
}) => {
  const t = useTranslations("Games.WordDefense");

  return (
    <div
      role="group"
      aria-label={t("choices_label")}
      aria-busy={coolingDown}
      className="relative! grid! grid-cols-1! gap-1.5! sm:gap-2!"
    >
      {Array.from({ length: CHOICE_COUNT }, (_, i) => {
        const choice = round?.choices[i];
        const isWrong = wrongPicks.includes(i);
        const isRevealed = revealed === i;
        const locked =
          disabled || coolingDown || !round || revealed !== null || isWrong;

        const state = isRevealed
          ? "border-emerald-500! bg-emerald-50! shadow-[0_0_0_4px_rgba(16,185,129,0.18)]! dark:bg-emerald-950/40!"
          : isWrong
            ? "border-red-300! bg-red-50! opacity-60! dark:bg-red-950/30!"
            : "border-gray-200! bg-surface! hover:-translate-y-0.5! hover:border-hongbao-gold-400! hover:shadow-[0_8px_20px_-12px_rgba(204,159,51,0.8)]! active:translate-y-0! active:scale-[0.98]!";

        return (
          <UnstyledButton
            key={i}
            ref={setChoiceRef(i)}
            onClick={() => onAnswer(i)}
            disabled={locked}
            aria-keyshortcuts={String(i + 1)}
            className={`${base} ${state} disabled:cursor-default! ${
              coolingDown && !isWrong && !isRevealed ? "opacity-45!" : ""
            }`}
          >
            <span
              className={`flex! h-7! w-7! shrink-0! items-center! justify-center! rounded-lg! text-xs! font-extrabold! ${
                isRevealed
                  ? "bg-emerald-500! text-white!"
                  : isWrong
                    ? "bg-red-400! text-white!"
                    : "bg-hongbao-red-50! text-hongbao-red-600! group-hover:bg-hongbao-gold-100! dark:text-night-red!"
              }`}
            >
              {isRevealed ? (
                <CheckIcon size={14} weight="bold" />
              ) : isWrong ? (
                <XIcon size={14} weight="bold" />
              ) : (
                i + 1
              )}
            </span>
            {/* fixed height keeps the buttons steady between rounds */}
            <span className="flex! min-h-[44px]! min-w-0! flex-1! items-center!">
              {choice && (
                <BilingualMeaning
                  en={choice.meaningEn}
                  mm={choice.meaningMm}
                  size="md"
                />
              )}
            </span>
          </UnstyledButton>
        );
      })}

      {/* wrong-answer lock: counts down from 2.00s, then the choices reopen */}
      {coolingDown && (
        <div
          role="status"
          className="pointer-events-auto! absolute! inset-0! z-10! flex! cursor-not-allowed! items-center! justify-center!"
        >
          <div className="flex! min-w-[180px]! flex-col! items-center! gap-1.5! rounded-2xl! bg-[#2a0a0a]/90! px-5! py-3! text-white! shadow-[0_16px_40px_-16px_rgba(0,0,0,0.8)]! ring-1! ring-red-400/40! backdrop-blur-sm!">
            <span className="flex! items-center! gap-1.5! text-xs! font-bold! uppercase! tracking-wider! text-red-200!">
              <HourglassMediumIcon size={14} weight="fill" />
              {t("cooldown_label")}
            </span>
            <span
              ref={cooldownValueRef}
              className="font-mono! text-3xl! font-extrabold! tabular-nums! text-hongbao-gold-300!"
            />
            <div className="h-1.5! w-full! overflow-hidden! rounded-full! bg-white/15!">
              <div
                ref={cooldownBarRef}
                className="h-full! w-full! origin-left! rounded-full! bg-hongbao-gold-300!"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChoiceButtons;
