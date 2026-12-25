/** One word the game can drop. */
export type TVocab = {
  id: string;
  hanzi: string;
  pinyin: string;
  /** Meaning in the player's language - what answers are matched on. */
  meaning: string;
  /** Both translations, shown together; either may be empty. */
  meaningEn: string;
  meaningMm: string;
};

/** The word on screen and its five answer choices. */
export type TRound = {
  /** Increments every round, so React can key on it. */
  id: number;
  word: TVocab;
  /** The words whose meanings are offered; one of them is `word`. */
  choices: TVocab[];
  correctIndex: number;
};

export type TSpeedId = "slow" | "normal" | "fast" | "extreme";

/** Chosen on the start screen, before the game begins. */
export type TGameSettings = {
  speed: TSpeedId;
  /** Seconds for a timed run; null = endless, play until the lives run out. */
  timeLimit: number | null;
};

export type TGameOverReason = "lives" | "time";

export type TStats = {
  score: number;
  lives: number;
  combo: number;
  maxCombo: number;
  correct: number;
  /** Wrong choices clicked. */
  wrong: number;
  /** Words that reached the bottom. */
  missed: number;
};

/** The falling word, in play-field units (0-1 on both axes). */
export type TFallingWord = {
  word: TVocab;
  /** Horizontal centre, 0 = left edge, 1 = right edge. */
  x: number;
  /** Vertical centre, 0 = top, 1 = ground. */
  y: number;
  /** Fraction of the field per second. */
  speed: number;
  /** Seconds since it spawned; drives wobble and the spawn pop. */
  age: number;
  wobble: number;
  /** Seconds left of the red "wrong answer" flash. */
  hurt: number;
};

export type TEngineEvent =
  | { type: "round"; round: TRound }
  | {
      type: "hit";
      word: TVocab;
      gained: number;
      combo: number;
      x: number;
      y: number;
    }
  | { type: "wrong"; choiceIndex: number; x: number; y: number }
  | { type: "miss"; word: TVocab; x: number }
  | { type: "stats"; stats: TStats }
  /** Timed runs only: fires once per whole second left. */
  | { type: "time"; secondsLeft: number }
  | {
      type: "gameover";
      reason: TGameOverReason;
      stats: TStats;
      missedWords: TVocab[];
    };

export type TEngineListener = (event: TEngineEvent) => void;
