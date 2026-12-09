"use client";

import type { TLevelOption } from "@/app/[locale]/games/word-defense/components/WordDefensePage/useContainer";
import { toVocab } from "@/app/[locale]/games/word-defense/engine/vocabulary";
import useGameLevels from "@/app/[locale]/games/word-defense/hooks/useGameLevels";
import useGameWords from "@/app/[locale]/games/word-defense/hooks/useGameWords";
import {
  canPlay,
  DEFAULT_SETTINGS,
} from "@/app/[locale]/games/word-mole/engine/MoleEngine";
import type {
  TMoleSettings,
  TMoleStats,
  TVocab,
} from "@/app/[locale]/games/word-mole/engine/types";
import { useLocale } from "next-intl";
import { useCallback, useMemo, useState } from "react";

export type TPhase = "intro" | "playing" | "over";

export type TMoleResult = {
  stats: TMoleStats;
  /** Words the player whacked wrong on, or let escape. */
  reviewWords: TVocab[];
};

/**
 * Word Mole page state: which HSK level to play, and the intro -> playing ->
 * results flow. Words are the same flashcard words Word Defense uses (hanzi,
 * pinyin and meanings). Results live only in memory - nothing is saved.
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

  // kept across "play again" and "change level"
  const [settings, setSettings] = useState<TMoleSettings>(DEFAULT_SETTINGS);

  const [phase, setPhase] = useState<TPhase>("intro");
  // bumping this remounts the stage, so a restart begins from scratch
  const [gameKey, setGameKey] = useState(0);
  const [result, setResult] = useState<TMoleResult | null>(null);

  const startGame = useCallback(() => {
    setResult(null);
    setGameKey((k) => k + 1);
    setPhase("playing");
  }, []);

  const finishGame = useCallback((next: TMoleResult) => {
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
