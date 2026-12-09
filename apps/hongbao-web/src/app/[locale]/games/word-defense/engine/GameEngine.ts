import type {
  TEngineEvent,
  TEngineListener,
  TFallingWord,
  TGameOverReason,
  TGameSettings,
  TSpeedId,
  TRound,
  TStats,
  TVocab,
} from "@/app/[locale]/games/word-defense/engine/types";

/**
 * Game rules for HongBao Word Defense, with no DOM or canvas in sight: the
 * loop calls `update(dt)`, the UI calls `answer(i)`, and everything the
 * renderer or React needs to know arrives as events. That keeps the rules
 * testable and lets React re-render only when something it shows changes.
 */

export const MAX_LIVES = 5;
export const CHOICE_COUNT = 5;
/** Seconds of calm after a hit / miss before the next word drops. */
const HIT_DELAY = 0.55;
const MISS_DELAY = 0.95;
/** A wrong answer makes the word fall this much faster. */
const WRONG_SPEEDUP = 1.18;

/**
 * Speed presets. `fall` scales how fast words drop; `points` rewards the
 * faster presets so a slow, safe run can't outscore a fast one.
 */
export const SPEED_PRESETS: Record<TSpeedId, { fall: number; points: number }> =
  {
    slow: { fall: 0.7, points: 0.8 },
    normal: { fall: 1, points: 1 },
    fast: { fall: 1.35, points: 1.25 },
    extreme: { fall: 1.75, points: 1.5 },
  };

/** Time-limit options in seconds; null = endless. */
export const TIME_LIMITS = [null, 60, 120, 180, 300] as const;

export const DEFAULT_SETTINGS: TGameSettings = {
  speed: "normal",
  timeLimit: null,
};

/** Seconds a word takes to fall at Normal speed; the speed preset scales it. */
const FALL_SECONDS = 8;

/** Points before the combo multiplier for a hit at height `y` (0-1). */
const basePoints = (y: number) => 100 + Math.round((1 - Math.min(y, 1)) * 100);

/** 1x at combo 1, +10% per streak step, capped at 2x. */
const comboMultiplier = (combo: number) => 1 + Math.min(combo - 1, 10) * 0.1;

const normalize = (text: string) => text.trim().toLowerCase();

const shuffle = <T>(items: T[]): T[] => {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const freshStats = (): TStats => ({
  score: 0,
  lives: MAX_LIVES,
  combo: 0,
  maxCombo: 0,
  correct: 0,
  wrong: 0,
  missed: 0,
});

/** True when `vocab` has enough distinct meanings for five choices. */
export const canPlay = (vocab: TVocab[]) =>
  new Set(vocab.map((v) => normalize(v.meaning))).size >= CHOICE_COUNT;

export class GameEngine {
  private vocab: TVocab[] = [];
  private queue: TVocab[] = [];
  private listeners = new Set<TEngineListener>();
  private roundId = 0;
  private nextSpawnIn = 0;
  private missedWords = new Map<string, TVocab>();
  private settings: TGameSettings = DEFAULT_SETTINGS;
  private lastWholeSecond = 0;

  /** Seconds left in a timed run; null when endless. */
  timeLeft: number | null = null;
  stats: TStats = freshStats();
  falling: TFallingWord | null = null;
  round: TRound | null = null;
  running = false;
  over = false;

  subscribe(listener: TEngineListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(event: TEngineEvent) {
    this.listeners.forEach((listener) => listener(event));
  }

  private emitStats() {
    this.emit({ type: "stats", stats: { ...this.stats } });
  }

  start(vocab: TVocab[], settings: TGameSettings = DEFAULT_SETTINGS) {
    this.settings = settings;
    this.timeLeft = settings.timeLimit;
    this.lastWholeSecond = settings.timeLimit ?? 0;
    this.vocab = vocab.filter((v) => v.hanzi && v.meaning);
    this.queue = shuffle(this.vocab);
    this.stats = freshStats();
    this.missedWords.clear();
    this.falling = null;
    this.round = null;
    this.over = false;
    this.running = true;
    this.nextSpawnIn = 0.2;
    this.emitStats();
    if (this.timeLeft !== null) {
      this.emit({ type: "time", secondsLeft: this.timeLeft });
    }
  }

  /** Advance the simulation by `dt` seconds. */
  update(dt: number) {
    if (!this.running || this.over) return;

    if (this.timeLeft !== null) {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      const whole = Math.ceil(this.timeLeft);
      if (whole !== this.lastWholeSecond) {
        this.lastWholeSecond = whole;
        this.emit({ type: "time", secondsLeft: whole });
      }
      if (this.timeLeft <= 0) {
        this.endGame("time");
        return;
      }
    }

    if (!this.falling) {
      this.nextSpawnIn -= dt;
      if (this.nextSpawnIn <= 0) this.spawn();
      return;
    }

    const word = this.falling;
    word.age += dt;
    word.y += word.speed * dt;
    word.hurt = Math.max(0, word.hurt - dt);

    if (word.y >= 1) this.miss();
  }

  /** The player picked choice `index`. Returns whether it was right. */
  answer(index: number): boolean {
    const round = this.round;
    const word = this.falling;
    if (!this.running || this.over || !round || !word) return false;
    if (round.word.id !== word.word.id) return false;

    if (index === round.correctIndex) {
      const stats = this.stats;
      stats.combo += 1;
      stats.maxCombo = Math.max(stats.maxCombo, stats.combo);
      stats.correct += 1;
      const gained = Math.round(
        basePoints(word.y) *
          comboMultiplier(stats.combo) *
          SPEED_PRESETS[this.settings.speed].points,
      );
      stats.score += gained;

      this.emit({
        type: "hit",
        word: word.word,
        gained,
        combo: stats.combo,
        x: word.x,
        y: word.y,
      });

      this.falling = null;
      this.round = null;
      this.nextSpawnIn = HIT_DELAY;
      this.emitStats();
      return true;
    }

    // wrong: the word keeps falling, only faster, and the streak breaks
    this.stats.wrong += 1;
    this.stats.combo = 0;
    word.speed *= WRONG_SPEEDUP;
    word.hurt = 0.35;
    this.emit({ type: "wrong", choiceIndex: index, x: word.x, y: word.y });
    this.emitStats();
    return false;
  }

  private spawn() {
    if (this.queue.length === 0) this.queue = shuffle(this.vocab);
    // never drop the same word twice in a row when the deck reshuffles
    if (this.queue[0]?.id === this.round?.word.id && this.queue.length > 1) {
      this.queue.push(this.queue.shift()!);
    }
    const word = this.queue.shift()!;

    const jitter = 0.92 + Math.random() * 0.16;
    this.falling = {
      word,
      x: 0.5,
      y: 0,
      speed:
        (1 / FALL_SECONDS) * jitter * SPEED_PRESETS[this.settings.speed].fall,
      age: 0,
      wobble: Math.random() * Math.PI * 2,
      hurt: 0,
    };

    const round = this.buildRound(word);
    this.round = round;
    this.emit({ type: "round", round });
  }

  private buildRound(word: TVocab): TRound {
    const answer = normalize(word.meaning);
    const used = new Set([answer]);
    const distractors: TVocab[] = [];
    for (const candidate of shuffle(this.vocab)) {
      const key = normalize(candidate.meaning);
      if (used.has(key)) continue;
      used.add(key);
      distractors.push(candidate);
      if (distractors.length === CHOICE_COUNT - 1) break;
    }
    const choices = shuffle([word, ...distractors]);
    return {
      id: ++this.roundId,
      word,
      choices,
      correctIndex: choices.indexOf(word),
    };
  }

  private miss() {
    const word = this.falling!;
    const stats = this.stats;
    stats.lives -= 1;
    stats.missed += 1;
    stats.combo = 0;
    this.missedWords.set(word.word.id, word.word);
    this.emit({ type: "miss", word: word.word, x: word.x });

    // a missed word comes back soon, so the player gets another try at it
    this.queue.splice(Math.min(2, this.queue.length), 0, word.word);

    this.falling = null;
    this.round = null;
    this.nextSpawnIn = MISS_DELAY;
    this.emitStats();

    if (stats.lives <= 0) this.endGame("lives");
  }

  private endGame(reason: TGameOverReason) {
    this.over = true;
    this.running = false;
    this.emit({
      type: "gameover",
      reason,
      stats: { ...this.stats },
      missedWords: [...this.missedWords.values()],
    });
  }

  pause() {
    if (!this.over) this.running = false;
  }

  resume() {
    if (!this.over && this.vocab.length) this.running = true;
  }

  dispose() {
    this.listeners.clear();
    this.running = false;
  }
}

/** Share of answers that were right, 0-100. Misses count as wrong. */
export const accuracyOf = (stats: TStats) => {
  const total = stats.correct + stats.wrong + stats.missed;
  return total === 0 ? 0 : Math.round((stats.correct / total) * 100);
};
