import type { TVocab } from "@/app/[locale]/games/word-defense/engine/types";

export type { TVocab };

/** Chosen on the start screen, before the game begins. */
export type TShooterSettings = {
  /** Length of the run in seconds. */
  duration: number;
  /** Print the pinyin under each bird's word. */
  showPinyin: boolean;
};

export type TShooterStats = {
  score: number;
  lives: number;
  combo: number;
  maxCombo: number;
  /** Right birds shot. */
  correct: number;
  /** Wrong birds shot. */
  wrong: number;
  /** Shots fired, hits and misses. */
  shots: number;
  /** Times the right bird flew off screen. */
  escaped: number;
  /** Difficulty step, from 1. */
  level: number;
};

export type TMotion = "straight" | "wave" | "diagonal" | "swoop";

/** A bird in flight, in the canvas's CSS pixels. */
export type TBird = {
  id: number;
  word: TVocab;
  x: number;
  /** Centre of the body, after the wave offset. */
  y: number;
  /** Centre line the wave oscillates around. */
  baseY: number;
  /** Current horizontal velocity, signed. */
  vx: number;
  /** Vertical drift, diagonal birds only. */
  vy: number;
  /** Base horizontal speed, unsigned. */
  speed: number;
  dir: 1 | -1;
  age: number;
  motion: TMotion;
  amp: number;
  freq: number;
  phase: number;
  /** Flight lane, or -1 for a diagonal bird that ignores lanes. */
  lane: number;
  palette: number;
  /** A bullet is on its way: no second shot, and it can't fly off. */
  locked: boolean;
};

export type TBullet = {
  id: number;
  x: number;
  y: number;
  /** Recent positions, newest last, for the trail. */
  trail: { x: number; y: number }[];
  /** The bird it homes in on, or null for a shot at empty sky. */
  birdId: number | null;
  tx: number;
  ty: number;
  /** Question it was fired at - stale shots don't count. */
  question: number;
};

/** What the renderer needs to animate a bird after it leaves the engine. */
export type TBirdSnapshot = {
  word: TVocab;
  x: number;
  y: number;
  vx: number;
  dir: 1 | -1;
  palette: number;
};

export type TGameOverReason = "lives" | "time";

export type TShooterEvent =
  /** A new meaning to look for. */
  | { type: "question"; word: TVocab; index: number }
  | { type: "fire"; x: number; y: number; angle: number }
  | { type: "hit"; bird: TBirdSnapshot; gained: number; combo: number }
  | { type: "wrong"; bird: TBirdSnapshot; lives: number }
  /** A shot landed on a bird after the question had already changed. */
  | { type: "spare"; bird: TBirdSnapshot }
  /** A shot at empty sky. */
  | { type: "miss"; x: number; y: number }
  /** The right bird flew off screen. */
  | { type: "escape"; word: TVocab }
  | { type: "level"; level: number }
  | { type: "stats"; stats: TShooterStats }
  /** Fires once per whole second left. */
  | { type: "time"; secondsLeft: number }
  | {
      type: "gameover";
      reason: TGameOverReason;
      stats: TShooterStats;
      reviewWords: TVocab[];
    };

export type TShooterListener = (event: TShooterEvent) => void;
