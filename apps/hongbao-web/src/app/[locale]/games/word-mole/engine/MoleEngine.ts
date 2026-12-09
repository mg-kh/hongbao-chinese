import type {
  TMole,
  TMoleEvent,
  TMoleListener,
  TMoleSettings,
  TMoleStats,
  TVocab,
} from "@/app/[locale]/games/word-mole/engine/types";

/**
 * Game rules for HongBao Word Mole, with no DOM or canvas: the loop calls
 * `update(dt)`, a click calls `whack(hole)`, and everything the renderer or
 * React needs arrives as events. Moles carry Chinese words; the player whacks
 * the one whose word matches the meaning on screen.
 */

export const HOLE_COUNT = 9;
export const POINTS_CORRECT = 10;
export const POINTS_WRONG = 5;
/** Distinct meanings needed so a question always has distractors. */
export const MIN_WORDS = 6;

/** Run lengths offered on the start screen, in seconds. */
export const DURATIONS = [60, 90, 120] as const;

export const DEFAULT_SETTINGS: TMoleSettings = {
  duration: 60,
  showPinyin: true,
};

/** Correct answers per difficulty step. */
const ANSWERS_PER_LEVEL = 3;
const MAX_LEVEL = 10;
/** A struck mole plays its reaction for this long before going down. */
const STRUCK_TIME = 0.55;
/** A hole stays empty this long after its mole goes down. */
const HOLE_REST = 0.3;
/** Calm after a correct hit, while the next question comes in. */
const QUESTION_GAP = 0.55;
/** After this many spawns without the right word, the next one is it. */
const FORCE_TARGET_AFTER = 2;
const TARGET_CHANCE = 0.42;

/** Difficulty for a level: shorter stays, faster spawns, more moles up. */
export const difficulty = (level: number) => ({
  upTime: Math.max(0.95, 2.4 - 0.16 * (level - 1)),
  spawnGap: Math.max(0.32, 0.95 - 0.07 * (level - 1)),
  maxUp: Math.min(5, 2 + Math.floor((level - 1) / 2)),
});

const normalize = (text: string) => text.trim().toLowerCase();

const shuffle = <T>(items: T[]): T[] => {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const pick = <T>(items: T[]): T =>
  items[Math.floor(Math.random() * items.length)];

/** True when `vocab` has enough distinct meanings to play. */
export const canPlay = (vocab: TVocab[]) =>
  new Set(vocab.map((v) => normalize(v.meaning))).size >= MIN_WORDS;

const freshStats = (): TMoleStats => ({
  score: 0,
  combo: 0,
  maxCombo: 0,
  correct: 0,
  wrong: 0,
  escaped: 0,
  level: 1,
});

type THole = {
  mole: TMole | null;
  /** Seconds until a mole may pop up here again. */
  rest: number;
};

export class MoleEngine {
  private listeners = new Set<TMoleListener>();
  private vocab: TVocab[] = [];
  /** Questions still to ask this cycle, so every word comes up before repeats. */
  private queue: TVocab[] = [];

  holes: THole[] = Array.from({ length: HOLE_COUNT }, () => ({
    mole: null,
    rest: 0,
  }));
  target: TVocab | null = null;
  stats: TMoleStats = freshStats();

  running = false;
  over = false;
  private timeLeft = 0;
  private lastWholeSecond = -1;
  private spawnIn = 0;
  private spawnsSinceTarget = 0;
  private questionIndex = 0;
  /** Words the player stumbled on this run, for the review list. */
  private review = new Map<string, TVocab>();

  subscribe(listener: TMoleListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(event: TMoleEvent) {
    this.listeners.forEach((listener) => listener(event));
  }

  start(vocab: TVocab[], settings: TMoleSettings) {
    this.vocab = vocab.slice();
    this.queue = [];
    this.holes.forEach((hole) => {
      hole.mole = null;
      hole.rest = 0;
    });
    this.stats = freshStats();
    this.review.clear();
    this.timeLeft = settings.duration;
    this.lastWholeSecond = -1;
    this.questionIndex = 0;
    this.spawnIn = 0.35;
    this.spawnsSinceTarget = 0;
    this.over = false;
    this.running = true;
    this.emit({ type: "stats", stats: { ...this.stats } });
    this.emitTime();
    this.nextQuestion();
  }

  pause() {
    this.running = false;
  }

  resume() {
    if (!this.over) this.running = true;
  }

  dispose() {
    this.running = false;
    this.listeners.clear();
  }

  // ---------------------------------------------------------- questions

  private nextQuestion() {
    if (!this.queue.length) {
      this.queue = shuffle(this.vocab);
      // never ask the same word twice in a row across a reshuffle
      if (this.queue.length > 1 && this.queue[0].id === this.target?.id) {
        this.queue.push(this.queue.shift()!);
      }
    }
    this.target = this.queue.shift()!;
    this.questionIndex += 1;
    this.spawnsSinceTarget = 0;
    this.emit({
      type: "question",
      word: this.target,
      index: this.questionIndex,
    });
  }

  /** A word for a distractor: different meaning and not already showing. */
  private distractor(): TVocab | null {
    const target = this.target;
    if (!target) return null;
    const meaning = normalize(target.meaning);
    const showing = new Set(
      this.holes.map((h) => h.mole?.word.hanzi).filter(Boolean),
    );
    const options = this.vocab.filter(
      (v) =>
        normalize(v.meaning) !== meaning &&
        v.hanzi !== target.hanzi &&
        !showing.has(v.hanzi),
    );
    return options.length ? pick(options) : null;
  }

  // ---------------------------------------------------------- loop

  update(dt: number) {
    if (!this.running || this.over) return;

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.emitTime();
    if (this.timeLeft <= 0) {
      this.finish();
      return;
    }

    const { upTime, spawnGap, maxUp } = difficulty(this.stats.level);

    this.holes.forEach((hole, index) => {
      if (hole.rest > 0) hole.rest = Math.max(0, hole.rest - dt);
      const mole = hole.mole;
      if (!mole) return;
      mole.age += dt;
      if (mole.state === "struck") {
        if (mole.age >= STRUCK_TIME) this.clearHole(index, "struck");
      } else if (mole.age >= mole.upTime) {
        if (mole.isTarget) {
          this.stats.escaped += 1;
          this.review.set(mole.word.id, mole.word);
          this.emit({ type: "escape", hole: index, word: mole.word });
        }
        this.clearHole(index, "timeout");
      }
    });

    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      const up = this.holes.filter((h) => h.mole?.state === "up").length;
      if (up < maxUp && this.spawn(upTime)) {
        // a little jitter so the rhythm never feels mechanical
        this.spawnIn = spawnGap * (0.75 + Math.random() * 0.5);
      } else {
        this.spawnIn = 0.1;
      }
    }
  }

  private spawn(upTime: number) {
    const free = this.holes
      .map((hole, index) => ({ hole, index }))
      .filter(({ hole }) => !hole.mole && hole.rest === 0);
    if (!free.length || !this.target) return false;

    const targetUp = this.holes.some(
      (h) => h.mole?.isTarget && h.mole.state === "up",
    );
    const wantTarget =
      !targetUp &&
      (this.spawnsSinceTarget >= FORCE_TARGET_AFTER ||
        Math.random() < TARGET_CHANCE);

    const word = wantTarget ? this.target : this.distractor();
    if (!word) return false;

    const { index, hole } = pick(free);
    // the right mole lingers a touch longer, so it is fair to spot
    const stay =
      (wantTarget ? upTime * 1.15 : upTime) * (0.9 + Math.random() * 0.2);
    hole.mole = {
      word,
      isTarget: wantTarget,
      age: 0,
      upTime: stay,
      state: "up",
    };
    this.spawnsSinceTarget = wantTarget ? 0 : this.spawnsSinceTarget + 1;
    this.emit({ type: "spawn", hole: index, word, upTime: stay });
    return true;
  }

  private clearHole(index: number, reason: "timeout" | "clear" | "struck") {
    const hole = this.holes[index];
    if (!hole.mole) return;
    hole.mole = null;
    hole.rest = HOLE_REST;
    // a struck mole sinks by itself as part of its reaction
    if (reason !== "struck") this.emit({ type: "hide", hole: index, reason });
  }

  // ---------------------------------------------------------- input

  /** The player hit `index`. Returns whether a mole was there. */
  whack(index: number) {
    if (!this.running || this.over) return false;
    const mole = this.holes[index]?.mole;
    if (!mole || mole.state !== "up") return false;

    mole.state = "struck";
    mole.age = 0;

    if (mole.isTarget) {
      this.stats.combo += 1;
      this.stats.maxCombo = Math.max(this.stats.maxCombo, this.stats.combo);
      this.stats.correct += 1;
      this.stats.score += POINTS_CORRECT;
      this.emit({
        type: "hit",
        hole: index,
        word: mole.word,
        gained: POINTS_CORRECT,
        combo: this.stats.combo,
      });

      const level = Math.min(
        MAX_LEVEL,
        1 + Math.floor(this.stats.correct / ANSWERS_PER_LEVEL),
      );
      if (level !== this.stats.level) {
        this.stats.level = level;
        this.emit({ type: "level", level });
      }

      // every other mole ducks, and a fresh question comes in
      this.holes.forEach((hole, i) => {
        if (i !== index && hole.mole?.state === "up")
          this.clearHole(i, "clear");
      });
      this.spawnIn = QUESTION_GAP;
      this.nextQuestion();
    } else {
      const lost = Math.min(POINTS_WRONG, this.stats.score);
      this.stats.combo = 0;
      this.stats.wrong += 1;
      this.stats.score -= lost;
      if (this.target) this.review.set(this.target.id, this.target);
      this.emit({ type: "wrong", hole: index, word: mole.word, lost });
    }

    this.emit({ type: "stats", stats: { ...this.stats } });
    return true;
  }

  // ---------------------------------------------------------- end

  private emitTime() {
    const whole = Math.ceil(this.timeLeft);
    if (whole === this.lastWholeSecond) return;
    this.lastWholeSecond = whole;
    this.emit({ type: "time", secondsLeft: whole });
  }

  private finish() {
    this.running = false;
    this.over = true;
    this.holes.forEach((hole, i) => {
      if (hole.mole) this.clearHole(i, "clear");
    });
    this.emit({
      type: "gameover",
      stats: { ...this.stats },
      reviewWords: Array.from(this.review.values()),
    });
  }

  /** Fraction of the run left, 1 -> 0, for the timer bar. */
  timeFraction(duration: number) {
    return duration > 0 ? this.timeLeft / duration : 0;
  }
}
