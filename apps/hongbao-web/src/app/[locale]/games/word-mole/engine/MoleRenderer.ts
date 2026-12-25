import { HOLE_COUNT } from "@/app/[locale]/games/word-mole/engine/MoleEngine";
import type {
  TMoleEvent,
  TVocab,
} from "@/app/[locale]/games/word-mole/engine/types";
import gsap from "gsap";

/**
 * Draws the mole field onto a canvas. Engine events start GSAP tweens on
 * plain "sprite" objects (rise, squash, tilt, glow...), and `render(dt)` -
 * called from the requestAnimationFrame loop - draws whatever those values
 * are right now. The renderer never changes game state.
 */

const FONT = `"MiSans", "PingFang SC", "Noto Sans SC", system-ui, sans-serif`;
const GOLD = "#ffd04d";
const RED = "#f5222d";
const RED_DEEP = "#b71c1c";
const CREAM = "#fff4d6";

/** Localized strings the canvas prints. */
export type TRendererLabels = {
  combo: (combo: number) => string;
  level: (level: number) => string;
  timesUp: string;
};

type TFace = "normal" | "happy" | "dizzy" | "surprised";

type TPalette = { fur: string; dark: string; belly: string };

const PALETTES: TPalette[] = [
  { fur: "#9c6b4a", dark: "#6e4630", belly: "#f6dcbc" },
  { fur: "#b9824f", dark: "#87592f", belly: "#fbe6c6" },
  { fur: "#8a7f93", dark: "#5f5668", belly: "#efe6f3" },
  { fur: "#c98a5c", dark: "#94603b", belly: "#ffecd2" },
];

/** What one hole shows. GSAP tweens these numbers; `render` reads them. */
type TSprite = {
  word: TVocab | null;
  palette: TPalette;
  /** 0 = in the hole, 1 = fully up. */
  rise: number;
  sx: number;
  sy: number;
  tilt: number;
  /** Gold halo after a correct hit, 0-1. */
  glow: number;
  /** Red tint after a wrong hit, 0-1. */
  flash: number;
  /** Dizzy stars, 0-1. */
  stars: number;
  face: TFace;
  /** Cached text sizes, valid for `fitFor` plaque width. */
  fitFor: number;
  hanziSize: number;
  pinyinSize: number;
  seed: number;
};

type THoleBox = {
  /** Centre of the hole opening. */
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** Cell bounds, for hit-testing. */
  left: number;
  top: number;
  right: number;
  bottom: number;
};

type TParticle = {
  active: boolean;
  kind: "confetti" | "coin" | "star" | "dust";
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  rot: number;
  vrot: number;
  color: string;
  gravity: number;
};

type TFloatText = {
  active: boolean;
  text: string;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
};

type TRing = {
  active: boolean;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  color: string;
  radius: number;
};

const PARTICLE_POOL = 320;
const TEXT_POOL = 10;
const RING_POOL = 8;
const CONFETTI = [RED, "#ff7a26", GOLD, "#4cc38a", "#3fa9f5", "#c06cf0"];

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export class MoleRenderer {
  private ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private time = 0;
  private lowFx = false;

  private holes: THoleBox[] = [];
  private cellW = 0;
  private cellH = 0;
  private sprites: TSprite[] = [];
  /** Grass, holes and bunting - redrawn only on resize. */
  private backdrop: HTMLCanvasElement | null = null;

  private particles: TParticle[] = [];
  private texts: TFloatText[] = [];
  private rings: TRing[] = [];

  private fx = { shake: 0, flash: 0, flashColor: "255,255,255" };
  private banner = { text: "", scale: 0, alpha: 0, color: GOLD };
  private hammer = { x: -999, y: -999, swing: 0.55, alpha: 0, mouse: false };
  private bannerAnim: gsap.core.Animation | null = null;
  private hammerAnim: gsap.core.Animation | null = null;

  /**
   * Every GSAP animation this renderer owns, with the sprite it moves (if
   * any), so pause / dispose / a new pop-up reach all of them.
   */
  private tweens = new Map<gsap.core.Animation, TSprite | null>();

  constructor(
    private canvas: HTMLCanvasElement,
    private labels: TRendererLabels,
    private showPinyin: boolean,
  ) {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas 2D is not supported");
    this.ctx = ctx;

    for (let i = 0; i < HOLE_COUNT; i++) {
      this.sprites.push({
        word: null,
        palette: PALETTES[0],
        rise: 0,
        sx: 1,
        sy: 1,
        tilt: 0,
        glow: 0,
        flash: 0,
        stars: 0,
        face: "normal",
        fitFor: 0,
        hanziSize: 0,
        pinyinSize: 0,
        seed: Math.random() * 10,
      });
    }
    for (let i = 0; i < PARTICLE_POOL; i++) {
      this.particles.push({
        active: false,
        kind: "confetti",
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 1,
        size: 1,
        rot: 0,
        vrot: 0,
        color: GOLD,
        gravity: 0,
      });
    }
    for (let i = 0; i < TEXT_POOL; i++) {
      this.texts.push({
        active: false,
        text: "",
        x: 0,
        y: 0,
        life: 0,
        maxLife: 1,
        color: GOLD,
        size: 20,
      });
    }
    for (let i = 0; i < RING_POOL; i++) {
      this.rings.push({
        active: false,
        x: 0,
        y: 0,
        life: 0,
        maxLife: 1,
        color: GOLD,
        radius: 40,
      });
    }
  }

  // ---------------------------------------------------------- tweens

  private own<T extends gsap.core.Animation>(
    animation: T,
    sprite: TSprite | null = null,
  ): T {
    this.tweens.set(animation, sprite);
    animation.eventCallback("onComplete", () => this.tweens.delete(animation));
    return animation;
  }

  /** Stops an animation this renderer started and forgets it. */
  private drop(animation: gsap.core.Animation | null) {
    if (!animation) return;
    animation.kill();
    this.tweens.delete(animation);
  }

  private stopSprite(sprite: TSprite) {
    this.tweens.forEach((owner, animation) => {
      if (owner !== sprite) return;
      animation.kill();
      this.tweens.delete(animation);
    });
  }

  pause() {
    this.tweens.forEach((_, animation) => animation.pause());
  }

  resume() {
    this.tweens.forEach((_, animation) => animation.resume());
  }

  dispose() {
    this.tweens.forEach((_, animation) => animation.kill());
    this.tweens.clear();
  }

  // ---------------------------------------------------------- layout

  resize(width: number, height: number) {
    if (width <= 0 || height <= 0) return;
    this.width = width;
    this.height = height;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.lowFx = width * height < 360 * 520;
    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);

    const pad = Math.max(8, Math.min(width, height) * 0.03);
    const top = Math.min(26, height * 0.05);
    let cellW = (width - pad * 2) / 3;
    let cellH = (height - pad * 2 - top) / 3;
    if (cellW > cellH * 1.4) cellW = cellH * 1.4;
    if (cellH > cellW * 1.2) cellH = cellW * 1.2;
    this.cellW = cellW;
    this.cellH = cellH;
    const gridX = (width - cellW * 3) / 2;
    const gridY = top + (height - top - cellH * 3) / 2;

    this.holes = [];
    for (let i = 0; i < HOLE_COUNT; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const rx = Math.min(cellW * 0.38, cellH * 0.44);
      this.holes.push({
        x: gridX + (col + 0.5) * cellW,
        y: gridY + row * cellH + cellH * 0.85,
        rx,
        ry: rx * 0.3,
        left: gridX + col * cellW,
        top: gridY + row * cellH,
        right: gridX + (col + 1) * cellW,
        bottom: gridY + (row + 1) * cellH,
      });
    }
    this.sprites.forEach((sprite) => (sprite.fitFor = 0));
    this.buildBackdrop();
  }

  /** The hole under a point in CSS pixels, or -1. */
  holeAt(x: number, y: number) {
    return this.holes.findIndex(
      (h) => x >= h.left && x < h.right && y >= h.top && y < h.bottom,
    );
  }

  /** Where the mallet lands for a keyboard whack on `index`. */
  holeCenter(index: number) {
    const hole = this.holes[index];
    return hole ? { x: hole.x, y: hole.y - this.cellH * 0.42 } : null;
  }

  private buildBackdrop() {
    const canvas = this.backdrop ?? document.createElement("canvas");
    this.backdrop = canvas;
    canvas.width = this.canvas.width;
    canvas.height = this.canvas.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { width: w, height: h } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // grass, with mown stripes
    const grass = ctx.createLinearGradient(0, 0, 0, h);
    grass.addColorStop(0, "#8fdc5e");
    grass.addColorStop(1, "#4aa84a");
    ctx.fillStyle = grass;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    const stripe = Math.max(28, w / 9);
    for (let x = -h; x < w + h; x += stripe * 2) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + stripe, 0);
      ctx.lineTo(x + stripe + h * 0.5, h);
      ctx.lineTo(x + h * 0.5, h);
      ctx.closePath();
      ctx.fill();
    }

    // little flowers and grass tufts, placed the same way every time
    let seed = 7;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    const flowerColors = ["#fff", "#ffd04d", "#ff8fb1", "#ffb35c"];
    for (let i = 0; i < Math.round((w * h) / 9000); i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      if (rnd() < 0.55) {
        ctx.strokeStyle = "rgba(40,110,40,0.45)";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x - 4, y);
        ctx.lineTo(x - 6, y - 7);
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - 9);
        ctx.moveTo(x + 4, y);
        ctx.lineTo(x + 6, y - 7);
        ctx.stroke();
      } else {
        const r = 2.2 + rnd() * 1.5;
        ctx.fillStyle = flowerColors[Math.floor(rnd() * flowerColors.length)];
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = "#ffd04d";
        ctx.beginPath();
        ctx.arc(x, y, r * 0.7, 0, 7);
        ctx.fill();
      }
    }

    // festive bunting across the top
    const flagW = Math.max(18, w / 22);
    const flagH = Math.min(22, h * 0.045);
    ctx.strokeStyle = "rgba(90,40,20,0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.quadraticCurveTo(w / 2, 10, w, 3);
    ctx.stroke();
    for (let x = 0, i = 0; x < w; x += flagW, i++) {
      const t = (x + flagW / 2) / w;
      const y = 3 + 14 * t * (1 - t);
      ctx.fillStyle = i % 2 ? GOLD : RED;
      ctx.beginPath();
      ctx.moveTo(x + 2, y);
      ctx.lineTo(x + flagW - 2, y);
      ctx.lineTo(x + flagW / 2, y + flagH);
      ctx.closePath();
      ctx.fill();
    }

    // dirt mounds and hole openings
    this.holes.forEach((hole) => {
      const { x, y, rx, ry } = hole;
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.beginPath();
      ctx.ellipse(x, y + ry * 0.9, rx * 1.32, ry * 1.6, 0, 0, Math.PI * 2);
      ctx.fill();

      const mound = ctx.createLinearGradient(0, y - ry * 2, 0, y + ry * 2);
      mound.addColorStop(0, "#c48a5a");
      mound.addColorStop(1, "#8a5532");
      ctx.fillStyle = mound;
      ctx.beginPath();
      ctx.ellipse(x, y + ry * 0.2, rx * 1.25, ry * 1.85, 0, 0, Math.PI * 2);
      ctx.fill();

      // pebbles on the mound
      ctx.fillStyle = "rgba(255,230,200,0.35)";
      [-0.95, -0.6, 0.7, 1.02].forEach((k, i) => {
        ctx.beginPath();
        ctx.ellipse(
          x + rx * k,
          y + ry * (i % 2 ? 1.1 : 0.6),
          rx * 0.06,
          ry * 0.18,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      });

      const pit = ctx.createRadialGradient(x, y + ry * 0.3, 0, x, y, rx);
      pit.addColorStop(0, "#120805");
      pit.addColorStop(1, "#3a2012");
      ctx.fillStyle = pit;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // ---------------------------------------------------------- events

  onEvent(event: TMoleEvent) {
    switch (event.type) {
      case "spawn":
        this.popUp(event.hole, event.word);
        break;
      case "hide":
        this.duck(event.hole, event.reason === "clear" ? 0.16 : 0.22);
        break;
      case "hit":
        this.hitCorrect(event.hole, event.gained, event.combo);
        break;
      case "wrong":
        this.hitWrong(event.hole, event.lost);
        break;
      case "level":
        this.showBanner(this.labels.level(event.level), "#7df9ff");
        break;
      case "gameover":
        this.showBanner(this.labels.timesUp, CREAM, 1.4);
        break;
    }
  }

  private popUp(index: number, word: TVocab) {
    const sprite = this.sprites[index];
    this.stopSprite(sprite);
    Object.assign(sprite, {
      word,
      palette: PALETTES[Math.floor(Math.random() * PALETTES.length)],
      rise: 0,
      sx: 1.12,
      sy: 0.8,
      tilt: 0,
      glow: 0,
      flash: 0,
      stars: 0,
      face: "normal" as TFace,
      fitFor: 0,
    });
    this.own(
      gsap.to(sprite, { rise: 1, duration: 0.3, ease: "back.out(1.7)" }),
      sprite,
    );
    this.own(
      gsap.to(sprite, {
        sx: 1,
        sy: 1,
        duration: 0.5,
        ease: "elastic.out(1,0.45)",
      }),
      sprite,
    );
    const hole = this.holes[index];
    if (hole) this.dust(hole.x, hole.y, 5);
  }

  private duck(index: number, duration: number) {
    const sprite = this.sprites[index];
    this.stopSprite(sprite);
    if (sprite.face === "normal") sprite.face = "surprised";
    this.own(gsap.to(sprite, { rise: 0, duration, ease: "power2.in" }), sprite);
  }

  private hitCorrect(index: number, gained: number, combo: number) {
    const sprite = this.sprites[index];
    const hole = this.holes[index];
    this.stopSprite(sprite);
    sprite.face = "happy";
    this.own(
      gsap
        .timeline()
        .to(sprite, { sx: 1.3, sy: 0.62, duration: 0.07, ease: "power2.out" })
        .to(sprite, {
          sx: 1,
          sy: 1,
          duration: 0.32,
          ease: "elastic.out(1,0.4)",
        })
        .to(sprite, { glow: 1, duration: 0.12 }, 0)
        .to(sprite, { rise: 0, duration: 0.22, ease: "power2.in" }, 0.38),
      sprite,
    );
    if (!hole) return;

    const headY = hole.y - this.cellH * 0.55;
    this.burst(hole.x, headY, combo);
    this.ring(hole.x, headY, GOLD, this.cellW * 0.55);
    this.floatText(`+${gained}`, hole.x, headY - this.cellH * 0.1, GOLD);
    this.fx.flash = 0.18;
    this.fx.flashColor = "255,215,90";
    this.fx.shake = Math.max(this.fx.shake, 3);

    if (combo >= 3) {
      this.showBanner(
        this.labels.combo(combo),
        GOLD,
        combo % 5 === 0 ? 1.3 : 1,
      );
    }
    if (combo > 0 && combo % 5 === 0) this.confettiRain(40 + combo * 2);
  }

  private hitWrong(index: number, lost: number) {
    const sprite = this.sprites[index];
    const hole = this.holes[index];
    this.stopSprite(sprite);
    sprite.face = "dizzy";
    sprite.flash = 1;
    sprite.stars = 1;
    this.own(
      gsap
        .timeline()
        .to(sprite, { sx: 1.22, sy: 0.72, duration: 0.07, ease: "power2.out" })
        .to(sprite, { sx: 1, sy: 1, duration: 0.25, ease: "back.out(3)" })
        .to(sprite, { flash: 0, duration: 0.5 }, 0.05)
        .to(
          sprite,
          {
            tilt: 0.16,
            duration: 0.06,
            yoyo: true,
            repeat: 5,
            ease: "sine.inOut",
          },
          0.05,
        )
        .to(sprite, { tilt: 0, duration: 0.05 })
        .to(sprite, { rise: 0, duration: 0.22, ease: "power2.in" }, 0.4),
      sprite,
    );
    if (!hole) return;
    const headY = hole.y - this.cellH * 0.5;
    this.ring(hole.x, headY, RED, this.cellW * 0.4);
    if (lost > 0) this.floatText(`-${lost}`, hole.x, headY, "#ff6b6b");
    this.fx.flash = 0.22;
    this.fx.flashColor = "245,34,45";
    this.fx.shake = Math.max(this.fx.shake, 8);
  }

  private showBanner(text: string, color: string, size = 1) {
    const banner = this.banner;
    this.drop(this.bannerAnim);
    Object.assign(banner, { text, color, scale: 0.3 * size, alpha: 1 });
    this.bannerAnim = this.own(
      gsap
        .timeline()
        .to(banner, { scale: size, duration: 0.45, ease: "back.out(2.4)" })
        .to(banner, { alpha: 0, scale: size * 1.1, duration: 0.3 }, "+=0.55"),
    );
  }

  // ---------------------------------------------------------- hammer

  /** Track the mouse so the mallet follows it (mouse only). */
  pointerMove(x: number, y: number, mouse: boolean) {
    this.hammer.x = x;
    this.hammer.y = y;
    this.hammer.mouse = mouse;
    if (mouse) this.hammer.alpha = 1;
  }

  pointerLeave() {
    this.hammer.alpha = 0;
  }

  /** Swing the mallet at (x, y). `empty` = nothing was there to hit. */
  swing(x: number, y: number, mouse: boolean, empty: boolean) {
    const hammer = this.hammer;
    this.drop(this.hammerAnim);
    hammer.x = x;
    hammer.y = y;
    hammer.mouse = mouse;
    hammer.alpha = 1;
    const timeline = gsap
      .timeline()
      .to(hammer, { swing: -0.05, duration: 0.07, ease: "power3.in" })
      .to(hammer, { swing: 0.55, duration: 0.2, ease: "power2.out" });
    // on touch the mallet only shows for the swing itself
    if (!mouse) timeline.to(hammer, { alpha: 0, duration: 0.2 });
    this.hammerAnim = this.own(timeline);
    if (empty) this.dust(x, y, 6);
  }

  // ---------------------------------------------------------- effects

  private spawnParticle(): TParticle | null {
    return this.particles.find((p) => !p.active) ?? null;
  }

  private burst(x: number, y: number, combo: number) {
    const count = (this.lowFx ? 16 : 26) + Math.min(combo, 10) * 2;
    for (let i = 0; i < count; i++) {
      const p = this.spawnParticle();
      if (!p) return;
      const angle = rand(0, Math.PI * 2);
      const speed = rand(120, 340);
      const roll = Math.random();
      Object.assign(p, {
        active: true,
        kind: roll < 0.35 ? "coin" : roll < 0.55 ? "star" : "confetti",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 140,
        life: 0,
        maxLife: rand(0.6, 1.1),
        size: rand(4, 8),
        rot: rand(0, 6),
        vrot: rand(-10, 10),
        color: CONFETTI[Math.floor(Math.random() * CONFETTI.length)],
        gravity: 620,
      });
    }
  }

  private confettiRain(count: number) {
    for (let i = 0; i < count; i++) {
      const p = this.spawnParticle();
      if (!p) return;
      Object.assign(p, {
        active: true,
        kind: "confetti",
        x: rand(0, this.width),
        y: rand(-60, -10),
        vx: rand(-40, 40),
        vy: rand(80, 200),
        life: 0,
        maxLife: rand(1.6, 2.6),
        size: rand(5, 9),
        rot: rand(0, 6),
        vrot: rand(-8, 8),
        color: CONFETTI[Math.floor(Math.random() * CONFETTI.length)],
        gravity: 140,
      });
    }
  }

  private dust(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) {
      const p = this.spawnParticle();
      if (!p) return;
      Object.assign(p, {
        active: true,
        kind: "dust",
        x: x + rand(-14, 14),
        y: y + rand(-4, 4),
        vx: rand(-60, 60),
        vy: rand(-70, -20),
        life: 0,
        maxLife: rand(0.35, 0.6),
        size: rand(4, 9),
        rot: 0,
        vrot: 0,
        color: "rgba(150,105,70,1)",
        gravity: 60,
      });
    }
  }

  private ring(x: number, y: number, color: string, radius: number) {
    const ring = this.rings.find((r) => !r.active);
    if (!ring) return;
    Object.assign(ring, {
      active: true,
      x,
      y,
      life: 0,
      maxLife: 0.45,
      color,
      radius,
    });
  }

  private floatText(text: string, x: number, y: number, color: string) {
    const item = this.texts.find((t) => !t.active);
    if (!item) return;
    Object.assign(item, {
      active: true,
      text,
      x,
      y,
      life: 0,
      maxLife: 0.9,
      color,
      size: Math.max(18, Math.min(34, this.cellW * 0.2)),
    });
  }

  // ---------------------------------------------------------- frame

  render(dt: number) {
    const { ctx } = this;
    if (!this.width || !this.backdrop) return;
    this.time += dt;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.backdrop, 0, 0);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (this.fx.shake > 0.1) {
      ctx.translate(rand(-1, 1) * this.fx.shake, rand(-1, 1) * this.fx.shake);
      this.fx.shake *= Math.pow(0.0015, dt);
    }

    // rows top to bottom, so a lower mole overlaps the one behind it
    for (let i = 0; i < HOLE_COUNT; i++) this.drawHole(i);

    this.drawRings(dt);
    this.drawParticles(dt);
    this.drawTexts(dt);
    this.drawBanner();
    this.drawHammer();

    if (this.fx.flash > 0.01) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = `rgba(${this.fx.flashColor},${this.fx.flash})`;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.fx.flash *= Math.pow(0.002, dt);
    }
  }

  private drawHole(index: number) {
    const { ctx } = this;
    const hole = this.holes[index];
    const sprite = this.sprites[index];
    if (!hole) return;

    if (sprite.word && sprite.rise > 0.005) {
      ctx.save();
      // everything below the hole's centre line is underground
      ctx.beginPath();
      ctx.rect(
        hole.left - this.cellW * 0.2,
        hole.top - this.cellH,
        this.cellW * 1.4,
        hole.y - hole.top + this.cellH,
      );
      ctx.clip();
      this.drawMole(hole, sprite);
      ctx.restore();
    }

    // front lip of the hole, over the mole's feet
    ctx.strokeStyle = "#a86b42";
    ctx.lineWidth = Math.max(3, hole.ry * 0.45);
    ctx.beginPath();
    ctx.ellipse(hole.x, hole.y, hole.rx, hole.ry, 0, 0.08, Math.PI - 0.08);
    ctx.stroke();
  }

  private drawMole(hole: THoleBox, sprite: TSprite) {
    const { ctx } = this;
    const bodyW = hole.rx * 1.45;
    const bodyH = this.cellH * 0.4;
    const plaqueW = Math.min(this.cellW * 0.94, hole.rx * 2.6);
    const plaqueH = this.cellH * (this.showPinyin ? 0.3 : 0.24);
    const travel = bodyH + plaqueH + hole.ry * 2;
    const pal = sprite.palette;
    const t = this.time + sprite.seed;

    ctx.save();
    ctx.translate(hole.x, hole.y + hole.ry * 0.6 + (1 - sprite.rise) * travel);
    ctx.rotate(sprite.tilt);
    ctx.scale(sprite.sx, sprite.sy);

    // gold halo behind a correct mole
    if (sprite.glow > 0.01) {
      const halo = ctx.createRadialGradient(
        0,
        -bodyH,
        0,
        0,
        -bodyH,
        bodyW * 1.3,
      );
      halo.addColorStop(0, `rgba(255,220,90,${0.75 * sprite.glow})`);
      halo.addColorStop(1, "rgba(255,220,90,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -bodyH, bodyW * 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // ears
    ctx.fillStyle = pal.dark;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.arc(side * bodyW * 0.36, -bodyH * 0.93, bodyW * 0.13, 0, Math.PI * 2);
      ctx.fill();
    });

    // body
    const fur = ctx.createLinearGradient(0, -bodyH, 0, bodyH * 0.2);
    fur.addColorStop(0, pal.fur);
    fur.addColorStop(1, pal.dark);
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.roundRect(-bodyW / 2, -bodyH, bodyW, bodyH * 1.3, [
      bodyW / 2,
      bodyW / 2,
      bodyW * 0.2,
      bodyW * 0.2,
    ]);
    ctx.fill();

    // belly
    ctx.fillStyle = pal.belly;
    ctx.beginPath();
    ctx.ellipse(
      0,
      -bodyH * 0.22,
      bodyW * 0.32,
      bodyH * 0.38,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    // cheeks
    ctx.fillStyle = "rgba(255,120,140,0.45)";
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.ellipse(
        side * bodyW * 0.3,
        -bodyH * 0.52,
        bodyW * 0.08,
        bodyW * 0.05,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    });

    this.drawFace(sprite.face, bodyW, bodyH, t);

    // red tint after a wrong hit
    if (sprite.flash > 0.01) {
      ctx.fillStyle = `rgba(245,34,45,${0.45 * sprite.flash})`;
      ctx.beginPath();
      ctx.roundRect(-bodyW / 2, -bodyH, bodyW, bodyH * 1.3, [
        bodyW / 2,
        bodyW / 2,
        0,
        0,
      ]);
      ctx.fill();
    }

    // the word placard, held over the head
    const sway = Math.sin(t * 2.6) * 0.035 * sprite.rise;
    ctx.save();
    ctx.translate(0, -bodyH * 0.92);
    ctx.rotate(sway);
    this.drawPlaque(sprite, plaqueW, plaqueH);
    // paws gripping the placard
    ctx.fillStyle = pal.fur;
    ctx.strokeStyle = pal.dark;
    ctx.lineWidth = 1.5;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.ellipse(
        side * plaqueW * 0.3,
        -plaqueH * 0.06,
        bodyW * 0.1,
        bodyW * 0.08,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();

    // dizzy stars circling the head
    if (sprite.stars > 0.01) {
      ctx.fillStyle = `rgba(255,215,80,${sprite.stars})`;
      for (let i = 0; i < 3; i++) {
        const a = t * 6 + (i / 3) * Math.PI * 2;
        this.starPath(
          Math.cos(a) * bodyW * 0.45,
          -bodyH * 0.78 + Math.sin(a) * bodyW * 0.12,
          bodyW * 0.08,
        );
        ctx.fill();
      }
    }

    ctx.restore();
  }

  private drawFace(face: TFace, bodyW: number, bodyH: number, t: number) {
    const { ctx } = this;
    const eyeY = -bodyH * 0.66;
    const eyeX = bodyW * 0.16;
    const eyeR = bodyW * 0.075;
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(2, bodyW * 0.04);
    ctx.strokeStyle = "#2a1410";
    ctx.fillStyle = "#2a1410";

    [-1, 1].forEach((side) => {
      const x = side * eyeX;
      if (face === "happy") {
        ctx.beginPath();
        ctx.arc(x, eyeY + eyeR * 0.4, eyeR, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else if (face === "dizzy") {
        const s = eyeR * 0.8;
        ctx.beginPath();
        ctx.moveTo(x - s, eyeY - s);
        ctx.lineTo(x + s, eyeY + s);
        ctx.moveTo(x + s, eyeY - s);
        ctx.lineTo(x - s, eyeY + s);
        ctx.stroke();
      } else {
        // blink every few seconds
        const blink = t % 3.4 < 0.12;
        const r = face === "surprised" ? eyeR * 1.15 : eyeR;
        ctx.beginPath();
        ctx.ellipse(x, eyeY, r, blink ? r * 0.15 : r, 0, 0, Math.PI * 2);
        ctx.fill();
        if (!blink) {
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(x - r * 0.3, eyeY - r * 0.35, r * 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#2a1410";
        }
      }
    });

    // nose
    ctx.fillStyle = "#ff8fa3";
    ctx.beginPath();
    ctx.ellipse(
      0,
      -bodyH * 0.5,
      bodyW * 0.09,
      bodyW * 0.065,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.arc(-bodyW * 0.03, -bodyH * 0.52, bodyW * 0.022, 0, Math.PI * 2);
    ctx.fill();

    // mouth: buck teeth, or an "o" when surprised / dizzy
    const mouthY = -bodyH * 0.42;
    if (face === "surprised" || face === "dizzy") {
      ctx.fillStyle = "#5a1f1f";
      ctx.beginPath();
      ctx.ellipse(
        0,
        mouthY + bodyW * 0.04,
        bodyW * 0.05,
        bodyW * 0.06,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    } else {
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "rgba(42,20,16,0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-bodyW * 0.06, mouthY, bodyW * 0.12, bodyW * 0.09, 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, mouthY);
      ctx.lineTo(0, mouthY + bodyW * 0.09);
      ctx.stroke();
    }
  }

  private drawPlaque(sprite: TSprite, w: number, h: number) {
    const { ctx } = this;
    const word = sprite.word;
    if (!word) return;

    if (sprite.fitFor !== w) this.fitText(sprite, w, h);

    const x = -w / 2;
    const y = -h;
    const r = Math.min(12, h * 0.25);

    if (!this.lowFx) {
      ctx.shadowColor = "rgba(60,10,10,0.35)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
    }
    const fill = ctx.createLinearGradient(0, y, 0, 0);
    if (sprite.glow > 0.5) {
      fill.addColorStop(0, "#ffe27a");
      fill.addColorStop(1, "#f5b82e");
    } else {
      fill.addColorStop(0, RED);
      fill.addColorStop(1, RED_DEEP);
    }
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.strokeStyle = GOLD;
    ctx.lineWidth = Math.max(2, h * 0.05);
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 3, w - 6, h - 6, Math.max(2, r - 3));
    ctx.stroke();

    const textColor = sprite.glow > 0.5 ? RED_DEEP : CREAM;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = textColor;
    const hasPinyin = this.showPinyin && !!word.pinyin;
    const hanziY = hasPinyin ? y + h * 0.42 : y + h * 0.53;
    ctx.font = `700 ${sprite.hanziSize}px ${FONT}`;
    ctx.fillText(word.hanzi, 0, hanziY);
    if (hasPinyin) {
      ctx.font = `600 ${sprite.pinyinSize}px ${FONT}`;
      ctx.fillStyle = sprite.glow > 0.5 ? RED_DEEP : "rgba(255,230,170,0.95)";
      ctx.fillText(word.pinyin, 0, y + h * 0.78);
    }
  }

  /** Largest font that keeps the word inside the placard. */
  private fitText(sprite: TSprite, w: number, h: number) {
    const { ctx } = this;
    const word = sprite.word;
    if (!word) return;
    const hasPinyin = this.showPinyin && !!word.pinyin;
    ctx.font = `700 100px ${FONT}`;
    const hanziWidth = ctx.measureText(word.hanzi).width / 100 || 1;
    sprite.hanziSize = Math.max(
      10,
      Math.min(h * (hasPinyin ? 0.5 : 0.66), (w * 0.84) / hanziWidth),
    );
    if (hasPinyin) {
      ctx.font = `600 100px ${FONT}`;
      const pinyinWidth = ctx.measureText(word.pinyin).width / 100 || 1;
      sprite.pinyinSize = Math.max(
        8,
        Math.min(h * 0.22, (w * 0.86) / pinyinWidth),
      );
    }
    sprite.fitFor = w;
  }

  private starPath(x: number, y: number, r: number) {
    const { ctx } = this;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
  }

  private drawParticles(dt: number) {
    const { ctx } = this;
    this.particles.forEach((p) => {
      if (!p.active) return;
      p.life += dt;
      if (p.life >= p.maxLife || p.y > this.height + 40) {
        p.active = false;
        return;
      }
      p.vy += p.gravity * dt;
      p.vx *= Math.pow(0.4, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      const fade = 1 - p.life / p.maxLife;
      ctx.globalAlpha = Math.min(1, fade * 1.6);

      switch (p.kind) {
        case "coin":
          ctx.fillStyle = GOLD;
          ctx.beginPath();
          ctx.ellipse(
            p.x,
            p.y,
            p.size,
            p.size * Math.abs(Math.cos(p.rot)),
            0,
            0,
            Math.PI * 2,
          );
          ctx.fill();
          ctx.strokeStyle = "#c99316";
          ctx.lineWidth = 1;
          ctx.stroke();
          break;
        case "star":
          ctx.fillStyle = p.color;
          this.starPath(p.x, p.y, p.size);
          ctx.fill();
          break;
        case "confetti":
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          ctx.restore();
          break;
        case "dust":
          ctx.fillStyle = p.color;
          ctx.globalAlpha = fade * 0.55;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 + p.life * 1.5), 0, Math.PI * 2);
          ctx.fill();
          break;
      }
    });
    ctx.globalAlpha = 1;
  }

  private drawRings(dt: number) {
    const { ctx } = this;
    this.rings.forEach((ring) => {
      if (!ring.active) return;
      ring.life += dt;
      if (ring.life >= ring.maxLife) {
        ring.active = false;
        return;
      }
      const k = ring.life / ring.maxLife;
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 6 * (1 - k) + 1;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius * (0.3 + k), 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }

  private drawTexts(dt: number) {
    const { ctx } = this;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    this.texts.forEach((item) => {
      if (!item.active) return;
      item.life += dt;
      if (item.life >= item.maxLife) {
        item.active = false;
        return;
      }
      const k = item.life / item.maxLife;
      const pop = k < 0.15 ? 0.6 + (k / 0.15) * 0.6 : 1.2 - Math.min(0.2, k);
      ctx.globalAlpha = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
      ctx.font = `900 ${item.size * pop}px ${FONT}`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(60,10,10,0.85)";
      const y = item.y - k * 50;
      ctx.strokeText(item.text, item.x, y);
      ctx.fillStyle = item.color;
      ctx.fillText(item.text, item.x, y);
    });
    ctx.globalAlpha = 1;
  }

  private drawBanner() {
    const { ctx, banner } = this;
    if (banner.alpha <= 0.01 || !banner.text) return;
    const size = Math.max(26, Math.min(54, this.width * 0.08)) * banner.scale;
    const x = this.width / 2;
    const y = this.height * 0.44;
    ctx.globalAlpha = banner.alpha;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 ${size}px ${FONT}`;
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(6, size * 0.18);
    ctx.strokeStyle = "rgba(80,12,12,0.9)";
    ctx.strokeText(banner.text, x, y);
    ctx.fillStyle = banner.color;
    ctx.fillText(banner.text, x, y);
    ctx.globalAlpha = 1;
  }

  private drawHammer() {
    const { ctx, hammer } = this;
    if (hammer.alpha <= 0.01) return;
    const len = Math.max(
      44,
      Math.min(90, Math.min(this.cellW, this.cellH) * 0.5),
    );
    // grip down-right of the pointer; at swing 0 the head lands on it
    const gripX = hammer.x + len * 0.72;
    const gripY = hammer.y + len * 0.72;

    ctx.save();
    ctx.globalAlpha = hammer.alpha;
    ctx.translate(gripX, gripY);
    ctx.rotate(-Math.PI / 4 + hammer.swing);

    // handle
    ctx.fillStyle = "#8a5a2b";
    ctx.beginPath();
    ctx.roundRect(-len * 0.06, -len, len * 0.12, len * 1.05, len * 0.05);
    ctx.fill();
    ctx.fillStyle = RED_DEEP;
    ctx.fillRect(-len * 0.07, -len * 0.18, len * 0.14, len * 0.16);

    // head: a red mallet with gold bands
    const headW = len * 0.66;
    const headH = len * 0.36;
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.roundRect(-headW / 2, -len - headH / 2, headW, headH, headH * 0.3);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.fillRect(
      -headW / 2 + headW * 0.14,
      -len - headH / 2,
      headW * 0.1,
      headH,
    );
    ctx.fillRect(
      headW / 2 - headW * 0.24,
      -len - headH / 2,
      headW * 0.1,
      headH,
    );
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(-headW / 2 + 3, -len - headH / 2 + 3, headW - 6, headH * 0.18);
    ctx.restore();
  }
}
