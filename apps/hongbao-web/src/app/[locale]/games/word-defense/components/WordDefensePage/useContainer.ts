"use client";

import {
  canPlay,
  DEFAULT_SETTINGS,
} from "@/app/[locale]/games/word-defense/engine/GameEngine";
import type {
  TGameOverReason,
  TGameSettings,
  TStats,
  TVocab,
} from "@/app/[locale]/games/word-defense/engine/types";
import { toVocab } from "@/app/[locale]/games/word-defense/engine/vocabulary";
import useGameLevels from "@/app/[locale]/games/word-defense/hooks/useGameLevels";
import useGameWords from "@/app/[locale]/games/word-defense/hooks/useGameWords";
import { useLocale } from "next-intl";
import { useCallback, useMemo, useState } from "react";

export type TPhase = "intro" | "playing" | "over";

export type TLevelOption = {
  value: string;
  label: string;
  count: number;
};

export type TGameResult = {
  stats: TStats;
  missedWords: TVocab[];
  reason: TGameOverReason;
};

/**
 * Word Defense page state: which HSK level to play, and the intro -> playing
 * -> results flow. Words come from the public `game-words` API (hanzi, pinyin
 * and meanings only), so anyone can play without buying a deck.
 * Results live only in memory - nothing is saved.
 */
const useContainer = () => {
  const locale = useLocale();
  const { levels, isLoading: loadingLevels } = useGameLevels();

  const levelOptions = useMemo<TLevelOption[]>(
    () =>
      levels.map((level) => ({
        value: level.id,
        label: level.name,
        count: level.wordCount,
      })),
    [levels],
  );

  // null = "the first level", until the player picks one
  const [pickedLevel, setPickedLevel] = useState<string | null>(null);
  const selectedLevel =
    levelOptions.find((l) => l.value === pickedLevel) ??
    levelOptions[0] ??
    null;

  const { words, isLoading: loadingWords } = useGameWords(
    selectedLevel?.value ?? null,
  );
  const vocab = useMemo(() => toVocab(words, locale), [words, locale]);

  // speed + time limit; kept across "play again" and "change level"
  const [settings, setSettings] = useState<TGameSettings>(DEFAULT_SETTINGS);

  const [phase, setPhase] = useState<TPhase>("intro");
  // bumping this remounts the stage, so "play again" starts from scratch
  const [gameKey, setGameKey] = useState(0);
  const [result, setResult] = useState<TGameResult | null>(null);

  const startGame = useCallback(() => {
    setResult(null);
    setGameKey((k) => k + 1);
    setPhase("playing");
  }, []);

  const finishGame = useCallback((next: TGameResult) => {
    setResult(next);
    setPhase("over");
  }, []);

  const backToMenu = useCallback(() => {
    setResult(null);
    setPhase("intro");
  }, []);

  return {
    phase,
    gameKey,
    result,
    levelOptions,
    selectedLevel,
    setPickedLevel,
    vocab,
    settings,
    setSettings,
    loadingLevels,
    loadingWords: !!selectedLevel && loadingWords,
    canStart: !!selectedLevel && !loadingWords && canPlay(vocab),
    startGame,
    finishGame,
    backToMenu,
  };
};

export default useContainer;
