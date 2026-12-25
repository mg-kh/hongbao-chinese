import type { TVocab } from "@/app/[locale]/games/word-defense/engine/types";

export type { TVocab };

/** Chosen on the start screen, before the game begins. */
export type TMoleSettings = {
  /** Length of the run in seconds. */
  duration: number;
  /** Print the pinyin under each mole's word. */
  showPinyin: boolean;
};

export type TMoleStats = {
  score: number;
  combo: number;
  maxCombo: number;
  /** Correct moles whacked. */
  correct: number;
  /** Wrong moles whacked. */
  wrong: number;
  /** Times the right mole ducked back before it was hit. */
  escaped: number;
  /** Difficulty step, from 1. */
  level: number;
};

/** A mole that is above ground and can be whacked. */
export type TMole = {
  word: TVocab;
  /** True when its word matches the current question. */
  isTarget: boolean;
  /** Seconds since it popped up. */
  age: number;
  /** Seconds it stays up before hiding. */
  upTime: number;
  /** "struck" = already whacked, playing its reaction, no longer clickable. */
  state: "up" | "struck";
};

export type THideReason = "timeout" | "clear" | "struck";

export type TMoleEvent =
  /** A new meaning to look for. */
  | { type: "question"; word: TVocab; index: number }
  | { type: "spawn"; hole: number; word: TVocab; upTime: number }
  | { type: "hide"; hole: number; reason: THideReason }
  | { type: "hit"; hole: number; word: TVocab; gained: number; combo: number }
  | { type: "wrong"; hole: number; word: TVocab; lost: number }
  /** The right mole hid before it was hit. */
  | { type: "escape"; hole: number; word: TVocab }
  | { type: "level"; level: number }
  | { type: "stats"; stats: TMoleStats }
  /** Fires once per whole second left. */
  | { type: "time"; secondsLeft: number }
  | { type: "gameover"; stats: TMoleStats; reviewWords: TVocab[] };

export type TMoleListener = (event: TMoleEvent) => void;
