import type {
  TBird,
  TBirdSnapshot,
  TBullet,
  TGameOverReason,
  TMotion,
  TShooterEvent,
  TShooterListener,
  TShooterSettings,
  TShooterStats,
  TVocab,
} from "@/app/[locale]/games/word-shooter/engine/types";

/**
 * Game rules for HongBao Word Shooter, with no DOM or canvas: the loop calls
 * `update(dt)`, a click calls `shoot(x, y)`, and everything the renderer or
 * React needs arrives as events. Birds carry Chinese words across the sky;
 * the player shoots the one whose word matches the meaning on screen.
 * Positions are in the canvas's CSS pixels - call `resize` before `start`.
 */

export const LIVES = 3;
export const POINTS_CORRECT = 10;
/** Distinct meanings needed so a question always has distractors. */
export const MIN_WORDS = 6;
/** Bird colour schemes the renderer knows about. */
export const PALETTE_COUNT = 5;

/** Run lengths offered on the start screen, in seconds. */
export const DURATIONS = [60, 90, 120] as const;

export const DEFAULT_SETTINGS: TShooterSettings = {
  duration: 90,
  showPinyin: true,
};

/** Correct answers per difficulty step. */
const ANSWERS_PER_LEVEL = 4;
const MAX_LEVEL = 10;
const FIRE_COOLDOWN = 0.14;
const MAX_BULLETS = 3;
const TRAIL_LENGTH = 8;

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T>(items: readonly T[]): T =>
  items[Math.floor(Math.random() * items.length)];

const shuffle = <T>(items: T[]): T[] => {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const normalize = (text: string) => text.trim().toLowerCase();

/** True when `vocab` has enough distinct meanings to play. */
export const canPlay = (vocab: TVocab[]) =>
  new Set(vocab.map((v) => normalize(v.meaning))).size >= MIN_WORDS;

/**
 * Field geometry for a canvas size. Shared with the renderer so the cannon
 * it draws is the cannon the engine fires from.
 */
export const computeLayout = (width: number, height: number) => {
  const r = clamp(Math.min(width * 0.055, height * 0.065), 20, 38);
  const groundH = clamp(height * 0.14, 56, 96);
  const groundY = height - groundH;
  const barrel = clamp(r * 1.9, 40, 70);
  const cannonX = width / 2;
  const cannonY = height - groundH * 0.42;
  const bandTop = r * 1.3 + 10;
  // keep the hanging word sign clear of the cannon
  const bandBottom = Math.max(bandTop + r, groundY - barrel - r * 2.4);
  return {
    r,
    groundY,
    barrel,
    cannonX,
    cannonY,
    bandTop,
    bandBottom,
    baseSpeed: clamp(width * 0.13, 65, 140),
    bulletSpeed: Math.max(1300, height * 2.6),
  };
};

export type TLayout = ReturnType<typeof computeLayout>;

/** Difficulty for a level: faster birds, more of them, wilder flight. */
export const difficulty = (level: number) => ({
  speedMul: 1 + 0.11 * (level - 1),
  maxBirds: Math.min(6, 3 + Math.floor((level - 1) / 2)),
  spawnGap: Math.max(0.45, 1.35 - 0.1 * (level - 1)),
  motions: (level < 2
    ? ["straight", "wave"]
    : level < 4
      ? ["straight", "wave", "wave", "diagonal"]
      : ["straight", "wave", "diagonal", "swoop"]) as TMotion[],
});

const freshStats = (): TShooterStats => ({
  score: 0,
  lives: LIVES,
  combo: 0,
  maxCombo: 0,
  correct: 0,
  wrong: 0,
  shots: 0,
  escaped: 0,
  level: 1,
});

const snapshot = (bird: TBird): TBirdSnapshot => ({
  word: bird.word,
  x: bird.x,
  y: bird.y,
  vx: bird.vx,
  dir: bird.dir,
  palette: bird.palette,
});

export class ShooterEngine {
  private listeners = new Set<TShooterListener>();
  private vocab: TVocab[] = [];
  /** Questions still to ask this cycle, so every word comes up before repeats. */
  private queue: TVocab[] = [];

  width = 0;
  height = 0;
  layout: TLayout = computeLayout(1, 1);

  birds: TBird[] = [];
  bullets: TBullet[] = [];
  target: TVocab | null = null;
  stats: TShooterStats = freshStats();
  /** Cannon angle in radians; -PI/2 points straight up. */
  aimAngle = -Math.PI / 2;

  running = false;
  over = false;
  private timeLeft = 0;
  private lastWholeSecond = -1;
  private spawnIn = 0;
  private cooldown = 0;
  private spawnsSinceTarget = 0;
  private questionIndex = 0;
  private nextId = 1;
  /** Words the player stumbled on this run, for the review list. */
  private review = new Map<string, TVocab>();

  subscribe(listener: TShooterListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(event: TShooterEvent) {
    this.listeners.forEach((listener) => listener(event));
  }

  /** New canvas size: birds keep their relative place in the sky. */
  resize(width: number, height: number) {
    if (width <= 0 || height <= 0) return;
    const sx = this.width ? width / this.width : 1;
    const sy = this.height ? height / this.height : 1;
    this.width = width;
    this.height = height;
    this.layout = computeLayout(width, height);
    const { bandTop, bandBottom } = this.layout;
    this.birds.forEach((bird) => {
      bird.x *= sx;
      bird.baseY = clamp(bird.baseY * sy, bandTop, bandBottom);
      bird.y = bird.baseY;
    });
    this.bullets.forEach((bullet) => {
      bullet.x *= sx;
      bullet.y *= sy;
      bullet.tx *= sx;
      bullet.ty *= sy;
      bullet.trail = [];
    });
  }

  start(vocab: TVocab[]) {
    this.vocab = vocab.slice();
    this.queue = [];
    this.birds = [];
    this.bullets = [];
    this.stats = freshStats();
    this.review.clear();
    this.lastWholeSecond = -1;
    this.questionIndex = 0;
    this.spawnIn = 0.3;
    this.cooldown = 0;
    this.spawnsSinceTarget = 0;
    this.over = false;
    this.running = true;
    this.emit({ type: "stats", stats: { ...this.stats } });
    this.nextQuestion();
  }

  /** Separate from `start` so the clock shows before the run begins. */
  setDuration(seconds: number) {
    this.timeLeft = seconds;
    this.lastWholeSecond = -1;
    this.emitTime();
  }

  pause() {
    this.running = false;
  }

  resume() {
    if (!this.over && this.target) this.running = true;
  }

  dispose() {
    this.running = false;
    this.listeners.clear();
  }

  // ---------------------------------------------------------- questions

  isTarget(bird: TBird) {
    return (
      !!this.target &&
      normalize(bird.word.meaning) === normalize(this.target.meaning)
    );
  }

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
    // if the right bird isn't already up, send one in soon
    if (!this.birds.some((b) => this.isTarget(b) && !b.locked)) {
      this.spawnIn = Math.min(this.spawnIn, 0.35);
    }
    this.emit({
      type: "question",
      word: this.target,
      index: this.questionIndex,
    });
  }

  /** A word for a distractor: different meaning and not already flying. */
  private distractor(): TVocab | null {
    const target = this.target;
    if (!target) return null;
    const meaning = normalize(target.meaning);
    const flying = new Set(this.birds.map((b) => b.word.hanzi));
    const options = this.vocab.filter(
      (v) =>
        normalize(v.meaning) !== meaning &&
        v.hanzi !== target.hanzi &&
        !flying.has(v.hanzi),
    );
    return options.length ? pick(options) : null;
  }

  // ---------------------------------------------------------- loop

  update(dt: number) {
    if (this.cooldown > 0) this.cooldown = Math.max(0, this.cooldown - dt);
    if (!this.running || this.over) return;

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.emitTime();
    if (this.timeLeft <= 0) {
      this.finish("time");
      return;
    }

    this.moveBirds(dt);
    this.moveBullets(dt);
    if (this.over) return;

    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      const { spawnGap } = difficulty(this.stats.level);
      // a little jitter so the rhythm never feels mechanical
      this.spawnIn = this.spawn()
        ? spawnGap * (0.75 + Math.random() * 0.5)
        : 0.15;
    }
  }

  private moveBirds(dt: number) {
    const { r, bandTop, bandBottom } = this.layout;
    const margin = r * 2.6;
    this.birds = this.birds.filter((bird) => {
      bird.age += dt;
      const surge =
        bird.motion === "swoop"
          ? 1 + 0.75 * Math.max(0, Math.sin(bird.age * 1.6 + bird.phase))
          : 1;
      bird.vx = bird.dir * bird.speed * surge;
      bird.x += bird.vx * dt;
      if (bird.motion === "diagonal") {
        bird.baseY += bird.vy * dt;
        if (bird.baseY < bandTop) {
          bird.baseY = bandTop;
          bird.vy = Math.abs(bird.vy);
        } else if (bird.baseY > bandBottom) {
          bird.baseY = bandBottom;
          bird.vy = -Math.abs(bird.vy);
        }
      }
      bird.y = bird.baseY + Math.sin(bird.age * bird.freq + bird.phase) * bird.amp;

      if (bird.locked) return true;
      const gone =
        (bird.dir > 0 && bird.x > this.width + margin) ||
        (bird.dir < 0 && bird.x < -margin);
      if (!gone) return true;
      if (this.isTarget(bird)) {
        this.stats.escaped += 1;
        this.review.set(bird.word.id, bird.word);
        this.emit({ type: "escape", word: bird.word });
      }
      return false;
    });
  }

  private moveBullets(dt: number) {
    const step = this.layout.bulletSpeed * dt;
    const arrived: TBullet[] = [];
    this.bullets = this.bullets.filter((bullet) => {
      const bird =
        bullet.birdId !== null
          ? this.birds.find((b) => b.id === bullet.birdId)
          : undefined;
      if (bullet.birdId !== null && !bird) bullet.birdId = null;
      const tx = bird ? bird.x : bullet.tx;
      const ty = bird ? bird.y : bullet.ty;
      bullet.trail.push({ x: bullet.x, y: bullet.y });
      if (bullet.trail.length > TRAIL_LENGTH) bullet.trail.shift();
      const dx = tx - bullet.x;
      const dy = ty - bullet.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= step) {
        bullet.x = tx;
        bullet.y = ty;
        arrived.push(bullet);
        return false;
      }
      bullet.x += (dx / dist) * step;
      bullet.y += (dy / dist) * step;
      return true;
    });
    arrived.forEach((bullet) => {
      if (this.over) return;
      const bird =
        bullet.birdId !== null
          ? this.birds.find((b) => b.id === bullet.birdId)
          : undefined;
      if (bird) this.resolve(bird, bullet);
      else this.emit({ type: "miss", x: bullet.x, y: bullet.y });
    });
  }

  /** Lane centre lines, top to bottom. */
  private laneYs() {
    const { r, bandTop, bandBottom } = this.layout;
    const count = Math.max(1, Math.floor((bandBottom - bandTop) / (r * 3.1)) + 1);
    if (count === 1) return [(bandTop + bandBottom) / 2];
    return Array.from(
      { length: count },
      (_, i) => bandTop + (i * (bandBottom - bandTop)) / (count - 1),
    );
  }

  private spawn() {
    if (!this.target || !this.width) return false;
    const { speedMul, maxBirds, motions } = difficulty(this.stats.level);
    const { r, bandTop, bandBottom, baseSpeed } = this.layout;

    const targetUp = this.birds.some((b) => this.isTarget(b) && !b.locked);
    const wantTarget =
      !targetUp && (this.spawnsSinceTarget >= 1 || Math.random() < 0.55);
    // the right bird may squeeze in over the cap, so it's never starved
    if (this.birds.length >= maxBirds + (wantTarget ? 1 : 0)) return false;

    const word = wantTarget ? this.target : this.distractor();
    if (!word) return false;

    const motion = pick(motions);
    // the right bird is a touch slower, so it's fair to read
    let speed =
      baseSpeed * speedMul * rand(0.82, 1.2) * (wantTarget ? 0.9 : 1);
    let dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
    let lane = -1;
    let baseY: number;
    let vy = 0;

    if (motion === "diagonal") {
      baseY = rand(bandTop, bandBottom);
      vy = (Math.random() < 0.5 ? -1 : 1) * speed * rand(0.18, 0.32);
    } else {
      // a lane flows one way; a newcomer needs room at its entry edge
      const lanes = this.laneYs();
      const options: { lane: number; dir: 1 | -1; cap: number }[] = [];
      lanes.forEach((_, i) => {
        const inLane = this.birds.filter((b) => b.lane === i);
        if (!inLane.length) {
          options.push({ lane: i, dir, cap: Infinity });
          return;
        }
        const laneDir = inLane[0].dir;
        if (inLane.some((b) => b.dir !== laneDir)) return;
        const entry = laneDir > 0 ? -r * 2 : this.width + r * 2;
        const crowded = inLane.some((b) => Math.abs(b.x - entry) < r * 5);
        if (crowded) return;
        options.push({
          lane: i,
          dir: laneDir,
          cap: Math.min(...inLane.map((b) => b.speed)),
        });
      });
      if (!options.length) return false;
      const choice = pick(options);
      lane = choice.lane;
      dir = choice.dir;
      // never catch up with the bird ahead in the same lane
      speed = Math.min(speed, choice.cap);
      baseY = lanes[lane];
    }

    const amp =
      motion === "straight"
        ? r * 0.08
        : motion === "diagonal"
          ? r * 0.15
          : r * rand(0.3, 0.45);

    this.birds.push({
      id: this.nextId++,
      word,
      x: dir > 0 ? -r * 2 : this.width + r * 2,
      y: baseY,
      baseY,
      vx: dir * speed,
      vy,
      speed,
      dir,
      age: 0,
      motion,
      amp,
      freq: motion === "straight" ? 3 : rand(1.8, 3),
      phase: rand(0, Math.PI * 2),
      lane,
      palette: Math.floor(Math.random() * PALETTE_COUNT),
      locked: false,
    });
    this.spawnsSinceTarget = wantTarget ? 0 : this.spawnsSinceTarget + 1;
    return true;
  }

  // ---------------------------------------------------------- input

  /** Where the muzzle is right now. */
  muzzle() {
    const { cannonX, cannonY, barrel } = this.layout;
    return {
      x: cannonX + Math.cos(this.aimAngle) * barrel,
      y: cannonY + Math.sin(this.aimAngle) * barrel,
    };
  }

  /** Turn the cannon towards (x, y), never below the horizon. */
  aimAt(x: number, y: number) {
    const { cannonX, cannonY } = this.layout;
    const angle = Math.atan2(y - cannonY, x - cannonX);
    // atan2 gives (0, PI] below the cannon: snap to the nearer side
    const upward = angle > 0 ? (x < cannonX ? -Math.PI : 0) : angle;
    this.aimAngle = clamp(upward, -Math.PI + 0.12, -0.12);
  }

  /** The topmost unlocked bird under (x, y), body or sign. */
  birdAt(x: number, y: number) {
    const { r } = this.layout;
    for (let i = this.birds.length - 1; i >= 0; i--) {
      const bird = this.birds[i];
      if (bird.locked) continue;
      if (
        Math.abs(x - bird.x) <= r * 1.6 &&
        y >= bird.y - r * 1.2 &&
        y <= bird.y + r * 2.7
      ) {
        return bird;
      }
    }
    return null;
  }

  /** Fire at (x, y). Returns whether a shot went out. */
  shoot(x: number, y: number) {
    if (!this.running || this.over) return false;
    if (this.cooldown > 0 || this.bullets.length >= MAX_BULLETS) return false;
    this.aimAt(x, y);
    const bird = this.birdAt(x, y);
    if (bird) bird.locked = true;
    const from = this.muzzle();
    this.bullets.push({
      id: this.nextId++,
      x: from.x,
      y: from.y,
      trail: [],
      birdId: bird?.id ?? null,
      tx: x,
      ty: y,
      question: this.questionIndex,
    });
    this.stats.shots += 1;
    this.cooldown = FIRE_COOLDOWN;
    this.emit({ type: "fire", x: from.x, y: from.y, angle: this.aimAngle });
    return true;
  }

  private resolve(bird: TBird, bullet: TBullet) {
    this.birds = this.birds.filter((b) => b !== bird);

    // the question moved on while this shot was flying: no score, no penalty
    if (bullet.question !== this.questionIndex) {
      this.emit({ type: "spare", bird: snapshot(bird) });
      return;
    }

    if (this.isTarget(bird)) {
      this.stats.combo += 1;
      this.stats.maxCombo = Math.max(this.stats.maxCombo, this.stats.combo);
      this.stats.correct += 1;
      this.stats.score += POINTS_CORRECT;
      this.emit({
        type: "hit",
        bird: snapshot(bird),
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
      this.nextQuestion();
    } else {
      this.stats.combo = 0;
      this.stats.wrong += 1;
      this.stats.lives = Math.max(0, this.stats.lives - 1);
      if (this.target) this.review.set(this.target.id, this.target);
      this.emit({ type: "wrong", bird: snapshot(bird), lives: this.stats.lives });
    }

    this.emit({ type: "stats", stats: { ...this.stats } });
    if (this.stats.lives <= 0) this.finish("lives");
  }

  // ---------------------------------------------------------- end

  private emitTime() {
    const whole = Math.ceil(this.timeLeft);
    if (whole === this.lastWholeSecond) return;
    this.lastWholeSecond = whole;
    this.emit({ type: "time", secondsLeft: whole });
  }

  private finish(reason: TGameOverReason) {
    this.running = false;
    this.over = true;
    this.bullets = [];
    this.emit({
      type: "gameover",
      reason,
      stats: { ...this.stats },
      reviewWords: Array.from(this.review.values()),
    });
  }

  /** Fraction of the run left, 1 -> 0, for the timer bar. */
  timeFraction(duration: number) {
    return duration > 0 ? this.timeLeft / duration : 0;
  }
}
