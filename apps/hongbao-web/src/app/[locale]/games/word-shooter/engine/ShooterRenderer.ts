import { roundRect } from "@/app/[locale]/games/word-defense/engine/CanvasRenderer";
import {
  computeLayout,
  type ShooterEngine,
  type TLayout,
} from "@/app/[locale]/games/word-shooter/engine/ShooterEngine";
import type {
  TBirdSnapshot,
  TShooterEvent,
  TVocab,
} from "@/app/[locale]/games/word-shooter/engine/types";

/**
 * Draws the sky, the birds and their word signs, the cannon, bullets and
 * every effect onto a canvas. `render(dt, engine)` is called from the
 * requestAnimationFrame loop and reads the engine's birds and bullets; engine
 * events start short-lived effects (explosions, falling birds, banners) that
 * live only here. The renderer never changes game state, and all its motion
 * is driven by `dt`, so pausing the loop pauses every animation.
 */

const FONT = `"MiSans", "PingFang SC", "Noto Sans SC", "Noto Sans Myanmar", "Padauk", system-ui, sans-serif`;
const GOLD = "#ffd04d";
const RED = "#f5222d";
const RED_DEEP = "#b71c1c";
const CREAM = "#fff4d6";

/** Localized strings the canvas prints. */
export type TRendererLabels = {
  combo: (combo: number) => string;
  level: (level: number) => string;
  timesUp: string;
  outOfLives: string;
};

type TPalette = {
  body: string;
  dark: string;
  belly: string;
  wing: string;
  beak: string;
};

/** Indexed by `TBird.palette`; keep in step with PALETTE_COUNT. */
const PALETTES: TPalette[] = [
  { body: "#ff7b54", dark: "#e2553a", belly: "#ffe1c8", wing: "#ffa077", beak: "#ffb703" },
  { body: "#5bb8ff", dark: "#3a8fdc", belly: "#e3f4ff", wing: "#8fd0ff", beak: "#ffb703" },
  { body: "#ffd23f", dark: "#efad00", belly: "#fff6cc", wing: "#ffe381", beak: "#ff8c42" },
  { body: "#ff8fc1", dark: "#e46aa2", belly: "#ffe6f2", wing: "#ffb6d8", beak: "#ffb703" },
  { body: "#7ed957", dark: "#50b333", belly: "#eaffdf", wing: "#a8ea8c", beak: "#ff9f1c" },
];
const HURT_PALETTE: TPalette = {
  body: "#ff4d4f",
  dark: "#c41d1f",
  belly: "#ffd6d6",
  wing: "#ff7875",
  beak: "#ffb703",
};

type TFace = "normal" | "happy" | "dizzy";

type TParticle = {
  active: boolean;
  kind: "feather" | "coin" | "spark" | "smoke" | "confetti";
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
  drag: number;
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

/** A bird that has left the engine but is still on screen. */
type TGhost = {
  active: boolean;
  /** pop = right answer: the bird bursts, its sign floats up.
   *  fall = wrong answer: the bird tumbles out of the sky.
   *  flee = stale shot: the bird flutters off. */
  kind: "pop" | "fall" | "flee";
  bird: TBirdSnapshot;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  life: number;
};

type TCloud = { x: number; y: number; scale: number; speed: number };

type TTextFit = { key: string; hanzi: number; pinyin: number; w: number };

const PARTICLE_POOL = 360;
const TEXT_POOL = 10;
const RING_POOL = 10;
const GHOST_POOL = 12;
const CONFETTI = [RED, "#ff7a26", GOLD, "#4cc38a", "#3fa9f5", "#c06cf0"];

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export class ShooterRenderer {
  private ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private time = 0;
  private lowFx = false;
  private layout: TLayout = computeLayout(1, 1);

  /** Sky, sun, mountains and ground - redrawn only on resize. */
  private backdrop: HTMLCanvasElement | null = null;
  private clouds: TCloud[] = [];

  private particles: TParticle[] = [];
  private texts: TFloatText[] = [];
  private rings: TRing[] = [];
  private ghosts: TGhost[] = [];
  private fits = new Map<string, TTextFit>();

  private fx = { shake: 0, flash: 0, flashColor: "255,255,255" };
  private banner = { text: "", color: GOLD, life: 0, maxLife: 0, size: 1 };
  private cannon = { recoil: 0, muzzle: 0 };
  private pointer = { x: -999, y: -999, alpha: 0, mouse: false, pulse: 0 };

  constructor(
    private canvas: HTMLCanvasElement,
    private labels: TRendererLabels,
    private showPinyin: boolean,
  ) {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas 2D is not supported");
    this.ctx = ctx;

    for (let i = 0; i < PARTICLE_POOL; i++) {
      this.particles.push({
        active: false,
        kind: "spark",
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
        drag: 0,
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
    for (let i = 0; i < GHOST_POOL; i++) {
      this.ghosts.push({
        active: false,
        kind: "pop",
        bird: { word: null as unknown as TVocab, x: 0, y: 0, vx: 0, dir: 1, palette: 0 },
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        rot: 0,
        vrot: 0,
        life: 0,
      });
    }
  }

  dispose() {
    this.backdrop = null;
    this.fits.clear();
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
    this.layout = computeLayout(width, height);
    this.fits.clear();

    const count = Math.max(3, Math.round(width / 180));
    this.clouds = Array.from({ length: count }, (_, i) => ({
      x: (i / count) * width + rand(-30, 30),
      y: rand(height * 0.06, this.layout.groundY * 0.7),
      scale: rand(0.6, 1.15) * Math.max(0.7, Math.min(1.3, width / 700)),
      speed: rand(6, 16),
    }));
    this.buildBackdrop();
  }

  private buildBackdrop() {
    const canvas = this.backdrop ?? document.createElement("canvas");
    this.backdrop = canvas;
    canvas.width = this.canvas.width;
    canvas.height = this.canvas.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { width: w, height: h } = this;
    const { groundY } = this.layout;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // sky, cool at the top and warm at the horizon
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, "#6ec3ff");
    sky.addColorStop(0.6, "#bfe6ff");
    sky.addColorStop(1, "#ffe7c4");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // sun with a soft glow and rays
    const sunX = w * 0.84;
    const sunY = h * 0.15;
    const sunR = Math.min(w, h) * 0.065;
    const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.5, sunX, sunY, sunR * 4);
    glow.addColorStop(0, "rgba(255,236,150,0.75)");
    glow.addColorStop(1, "rgba(255,236,150,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - sunR * 4, sunY - sunR * 4, sunR * 8, sunR * 8);
    ctx.strokeStyle = "rgba(255,220,110,0.45)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(sunX + Math.cos(a) * sunR * 1.35, sunY + Math.sin(a) * sunR * 1.35);
      ctx.lineTo(sunX + Math.cos(a) * sunR * 1.8, sunY + Math.sin(a) * sunR * 1.8);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffd65c";
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // two ranges of distant hills
    const range = (base: number, height: number, color: string, seed: number) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      for (let x = 0; x <= w; x += 8) {
        const y =
          base -
          height *
            (0.55 +
              0.3 * Math.sin(x * 0.011 + seed) +
              0.15 * Math.sin(x * 0.027 + seed * 2));
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, groundY);
      ctx.closePath();
      ctx.fill();
    };
    range(groundY, h * 0.2, "rgba(140,170,220,0.55)", 1.3);
    range(groundY, h * 0.12, "rgba(110,175,150,0.7)", 4.1);

    // a little pagoda on the far hill
    const px = w * 0.18;
    const pBase = groundY - h * 0.075;
    const unit = Math.max(5, Math.min(w, h) * 0.014);
    ctx.fillStyle = "rgba(160,40,40,0.55)";
    for (let tier = 0; tier < 3; tier++) {
      const y = pBase - tier * unit * 2.4;
      const half = unit * (2.6 - tier * 0.5);
      ctx.fillRect(px - half * 0.55, y - unit * 1.6, half * 1.1, unit * 1.6);
      ctx.beginPath();
      ctx.moveTo(px - half * 1.25, y - unit * 1.5);
      ctx.quadraticCurveTo(px, y - unit * 2.6, px + half * 1.25, y - unit * 1.5);
      ctx.lineTo(px + half * 0.8, y - unit * 2);
      ctx.lineTo(px - half * 0.8, y - unit * 2);
      ctx.closePath();
      ctx.fill();
    }

    // ground: a grassy hill the cannon sits on
    const grass = ctx.createLinearGradient(0, groundY, 0, h);
    grass.addColorStop(0, "#8fdc5e");
    grass.addColorStop(1, "#3f9c41");
    ctx.fillStyle = grass;
    ctx.beginPath();
    ctx.moveTo(0, groundY + 10);
    ctx.quadraticCurveTo(w / 2, groundY - 16, w, groundY + 10);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // tufts and flowers, placed the same way every time
    let seed = 11;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    const flowerColors = ["#fff", GOLD, "#ff8fb1", "#ffb35c"];
    for (let i = 0; i < Math.round(w / 22); i++) {
      const x = rnd() * w;
      const y = groundY + 14 + rnd() * (h - groundY - 18);
      if (rnd() < 0.55) {
        ctx.strokeStyle = "rgba(30,100,35,0.5)";
        ctx.lineWidth = 2;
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
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.7, 0, 7);
        ctx.fill();
      }
    }

    // red lanterns hanging in the top corners
    const lantern = (x: number, len: number) => {
      const lr = Math.max(10, Math.min(w, h) * 0.028);
      ctx.strokeStyle = "rgba(90,40,20,0.6)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, len);
      ctx.stroke();
      const cy = len + lr;
      ctx.fillStyle = GOLD;
      ctx.fillRect(x - lr * 0.5, len - 2, lr, 4);
      ctx.fillRect(x - lr * 0.5, cy + lr * 0.85, lr, 4);
      const body = ctx.createRadialGradient(x - lr * 0.3, cy - lr * 0.3, 0, x, cy, lr * 1.3);
      body.addColorStop(0, "#ff5a5f");
      body.addColorStop(1, RED_DEEP);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.ellipse(x, cy, lr * 1.15, lr, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,208,77,0.6)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(x, cy, lr * 0.5, lr, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.5;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(x + i * 3, cy + lr + 4);
        ctx.lineTo(x + i * 3, cy + lr + 4 + lr * 0.8);
        ctx.stroke();
      }
    };
    lantern(Math.max(22, w * 0.05), h * 0.03);
    lantern(Math.max(52, w * 0.12), h * 0.012);
    lantern(w - Math.max(22, w * 0.05), h * 0.03);
  }

  // ---------------------------------------------------------- events

  onEvent(event: TShooterEvent) {
    switch (event.type) {
      case "fire":
        this.cannon.recoil = 1;
        this.cannon.muzzle = 1;
        this.smoke(event.x, event.y, 4);
        break;
      case "hit":
        this.explodeCorrect(event.bird, event.gained, event.combo);
        break;
      case "wrong":
        this.explodeWrong(event.bird);
        break;
      case "spare":
        this.ghost("flee", event.bird);
        this.feathers(event.bird.x, event.bird.y, event.bird.palette, 6);
        break;
      case "miss":
        this.smoke(event.x, event.y, 5);
        this.sparks(event.x, event.y, 6, CREAM);
        break;
      case "level":
        this.showBanner(this.labels.level(event.level), "#7df9ff");
        break;
      case "gameover":
        this.showBanner(
          event.reason === "lives" ? this.labels.outOfLives : this.labels.timesUp,
          CREAM,
          1.3,
          2.2,
        );
        break;
    }
  }

  private explodeCorrect(bird: TBirdSnapshot, gained: number, combo: number) {
    const { r } = this.layout;
    this.ghost("pop", bird);
    this.feathers(bird.x, bird.y, bird.palette, this.lowFx ? 10 : 16);
    this.burst(bird.x, bird.y, combo);
    this.ring(bird.x, bird.y, GOLD, r * 2.4);
    this.ring(bird.x, bird.y, CREAM, r * 1.5);
    this.floatText(`+${gained}`, bird.x, bird.y - r * 1.2, GOLD);
    this.fx.flash = 0.16;
    this.fx.flashColor = "255,215,90";
    this.fx.shake = Math.max(this.fx.shake, 4);
    if (combo >= 3) {
      this.showBanner(this.labels.combo(combo), GOLD, combo % 5 === 0 ? 1.3 : 1);
    }
    if (combo > 0 && combo % 5 === 0) this.confettiRain(40 + combo * 2);
  }

  private explodeWrong(bird: TBirdSnapshot) {
    const { r } = this.layout;
    this.ghost("fall", bird);
    this.feathers(bird.x, bird.y, bird.palette, 10);
    this.sparks(bird.x, bird.y, 10, "#ff6b6b");
    this.ring(bird.x, bird.y, RED, r * 1.8);
    this.floatText("-1 ♥", bird.x, bird.y - r * 1.2, "#ff4d4f");
    this.fx.flash = 0.24;
    this.fx.flashColor = "245,34,45";
    this.fx.shake = Math.max(this.fx.shake, 10);
  }

  private showBanner(text: string, color: string, size = 1, maxLife = 1.3) {
    Object.assign(this.banner, { text, color, size, life: 0, maxLife });
  }

  // ---------------------------------------------------------- pointer

  pointerMove(x: number, y: number, mouse: boolean) {
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.mouse = mouse;
    if (mouse) this.pointer.alpha = 1;
  }

  /** A tap or click: the crosshair snaps there and pulses. */
  pointerDown(x: number, y: number, mouse: boolean) {
    this.pointerMove(x, y, mouse);
    this.pointer.alpha = 1;
    this.pointer.pulse = 1;
  }

  pointerLeave() {
    this.pointer.alpha = 0;
  }

  // ---------------------------------------------------------- effects

  private spawnParticle(): TParticle | null {
    return this.particles.find((p) => !p.active) ?? null;
  }

  private emitParticle(props: Partial<TParticle>) {
    const p = this.spawnParticle();
    if (!p) return;
    Object.assign(p, {
      active: true,
      life: 0,
      rot: 0,
      vrot: 0,
      drag: 0,
      gravity: 0,
      ...props,
    });
  }

  private ghost(kind: TGhost["kind"], bird: TBirdSnapshot) {
    const ghost = this.ghosts.find((g) => !g.active);
    if (!ghost) return;
    Object.assign(ghost, {
      active: true,
      kind,
      bird,
      x: bird.x,
      y: bird.y,
      vx: kind === "fall" ? bird.vx * 0.3 : kind === "flee" ? bird.dir * 260 : 0,
      vy: kind === "fall" ? -160 : kind === "flee" ? -280 : -50,
      rot: 0,
      vrot: kind === "fall" ? rand(4, 7) * bird.dir : 0,
      life: 0,
    });
  }

  private feathers(x: number, y: number, palette: number, count: number) {
    const colors = PALETTES[palette] ?? PALETTES[0];
    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(60, 220);
      this.emitParticle({
        kind: "feather",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        maxLife: rand(0.9, 1.6),
        size: rand(5, 9),
        rot: rand(0, 6),
        vrot: rand(-6, 6),
        color: Math.random() < 0.5 ? colors.body : colors.wing,
        gravity: 140,
        drag: 2.4,
      });
    }
  }

  private burst(x: number, y: number, combo: number) {
    const count = (this.lowFx ? 14 : 24) + Math.min(combo, 10) * 2;
    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(140, 380);
      const roll = Math.random();
      this.emitParticle({
        kind: roll < 0.35 ? "coin" : roll < 0.6 ? "spark" : "confetti",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 120,
        maxLife: rand(0.6, 1.1),
        size: rand(4, 8),
        rot: rand(0, 6),
        vrot: rand(-10, 10),
        color: CONFETTI[Math.floor(Math.random() * CONFETTI.length)],
        gravity: 600,
      });
    }
  }

  private sparks(x: number, y: number, count: number, color: string) {
    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(80, 240);
      this.emitParticle({
        kind: "spark",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        maxLife: rand(0.25, 0.5),
        size: rand(3, 6),
        color,
        drag: 3,
      });
    }
  }

  private smoke(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) {
      this.emitParticle({
        kind: "smoke",
        x: x + rand(-6, 6),
        y: y + rand(-6, 6),
        vx: rand(-30, 30),
        vy: rand(-50, -15),
        maxLife: rand(0.4, 0.7),
        size: rand(6, 12),
        color: "rgba(255,255,255,1)",
        drag: 1.5,
      });
    }
  }

  private confettiRain(count: number) {
    for (let i = 0; i < count; i++) {
      this.emitParticle({
        kind: "confetti",
        x: rand(0, this.width),
        y: rand(-60, -10),
        vx: rand(-40, 40),
        vy: rand(80, 200),
        maxLife: rand(1.6, 2.6),
        size: rand(5, 9),
        rot: rand(0, 6),
        vrot: rand(-8, 8),
        color: CONFETTI[Math.floor(Math.random() * CONFETTI.length)],
        gravity: 140,
      });
    }
  }

  private ring(x: number, y: number, color: string, radius: number) {
    const ring = this.rings.find((r) => !r.active);
    if (!ring) return;
    Object.assign(ring, { active: true, x, y, life: 0, maxLife: 0.45, color, radius });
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
      size: Math.max(18, Math.min(32, this.layout.r * 0.85)),
    });
  }

  // ---------------------------------------------------------- frame

  render(dt: number, engine: ShooterEngine) {
    const { ctx } = this;
    if (!this.width || !this.backdrop) return;
    this.time += dt;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.backdrop, 0, 0);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (this.fx.shake > 0.1) {
      ctx.translate(rand(-1, 1) * this.fx.shake, rand(-1, 1) * this.fx.shake);
      this.fx.shake *= Math.pow(0.002, dt);
    }

    this.drawClouds(dt);
    engine.birds.forEach((bird) => {
      const tilt = Math.max(-0.25, Math.min(0.25, (bird.y - bird.baseY) * 0.01));
      this.drawSign(bird.x, bird.y, bird.word, bird.vx, bird.id, 1);
      this.drawBird(bird.x, bird.y, bird.dir, PALETTES[bird.palette], tilt, "normal", 1, bird.id);
    });
    this.drawGhosts(dt);
    this.drawBullets(engine);
    this.drawCannon(dt, engine.aimAngle);
    this.drawRings(dt);
    this.drawParticles(dt);
    this.drawTexts(dt);
    this.drawBanner(dt);
    this.drawCrosshair(dt, engine);

    if (this.fx.flash > 0.01) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = `rgba(${this.fx.flashColor},${this.fx.flash})`;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.fx.flash *= Math.pow(0.004, dt);
    }
  }

  private drawClouds(dt: number) {
    const { ctx } = this;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    this.clouds.forEach((cloud) => {
      cloud.x += cloud.speed * dt;
      const s = 34 * cloud.scale;
      if (cloud.x - s * 2 > this.width) cloud.x = -s * 2.2;
      const { x, y } = cloud;
      ctx.beginPath();
      ctx.arc(x, y, s * 0.62, 0, Math.PI * 2);
      ctx.arc(x + s * 0.7, y - s * 0.25, s * 0.75, 0, Math.PI * 2);
      ctx.arc(x + s * 1.45, y, s * 0.6, 0, Math.PI * 2);
      ctx.rect(x, y - s * 0.1, s * 1.45, s * 0.6);
      ctx.fill();
    });
  }

  /** Text sizes for a word's sign, measured once per word and size. */
  private fitText(word: TVocab): TTextFit {
    const { r } = this.layout;
    const key = `${word.id}:${r}`;
    const cached = this.fits.get(key);
    if (cached) return cached;
    const { ctx } = this;
    const maxW = r * 3.8;
    let hanzi = r * 0.78;
    ctx.font = `700 ${hanzi}px ${FONT}`;
    let hanziW = ctx.measureText(word.hanzi).width;
    if (hanziW > maxW - r * 0.5) {
      hanzi *= (maxW - r * 0.5) / hanziW;
      hanziW = maxW - r * 0.5;
    }
    let pinyin = r * 0.38;
    let pinyinW = 0;
    if (this.showPinyin && word.pinyin) {
      ctx.font = `600 ${pinyin}px ${FONT}`;
      pinyinW = ctx.measureText(word.pinyin).width;
      if (pinyinW > maxW - r * 0.4) {
        pinyin *= (maxW - r * 0.4) / pinyinW;
        pinyinW = maxW - r * 0.4;
      }
    }
    const fit = {
      key,
      hanzi,
      pinyin,
      w: Math.max(r * 2.1, hanziW + r * 0.6, pinyinW + r * 0.5),
    };
    this.fits.set(key, fit);
    return fit;
  }

  /** The red word sign that hangs from a bird's feet. */
  private drawSign(
    x: number,
    y: number,
    word: TVocab,
    vx: number,
    seed: number,
    alpha: number,
    glow = 0,
  ) {
    const { ctx } = this;
    const { r } = this.layout;
    const fit = this.fitText(word);
    const withPinyin = this.showPinyin && !!word.pinyin;
    const h = withPinyin ? r * 1.4 : r * 1.0;
    const top = r * 1.25;
    // it lags behind the flight and sways a little
    const sway = -vx * 0.0007 + Math.sin(this.time * 2.2 + seed) * 0.05;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y + r * 0.75);
    ctx.rotate(sway);

    ctx.strokeStyle = "rgba(80,40,20,0.75)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-r * 0.2, 0);
    ctx.lineTo(-fit.w * 0.32, top - r * 0.75);
    ctx.moveTo(r * 0.2, 0);
    ctx.lineTo(fit.w * 0.32, top - r * 0.75);
    ctx.stroke();

    const sy = top - r * 0.75;
    if (glow > 0) {
      ctx.shadowColor = `rgba(255,208,77,${glow})`;
      ctx.shadowBlur = 24;
    }
    const plate = ctx.createLinearGradient(0, sy, 0, sy + h);
    plate.addColorStop(0, "#ff4d4f");
    plate.addColorStop(1, RED_DEEP);
    ctx.fillStyle = plate;
    roundRect(ctx, -fit.w / 2, sy, fit.w, h, r * 0.28);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = CREAM;
    ctx.font = `700 ${fit.hanzi}px ${FONT}`;
    ctx.fillText(word.hanzi, 0, sy + (withPinyin ? h * 0.38 : h * 0.52));
    if (withPinyin) {
      ctx.fillStyle = GOLD;
      ctx.font = `600 ${fit.pinyin}px ${FONT}`;
      ctx.fillText(word.pinyin, 0, sy + h * 0.78);
    }
    ctx.restore();
  }

  private drawBird(
    x: number,
    y: number,
    dir: number,
    p: TPalette,
    tilt: number,
    face: TFace,
    alpha: number,
    seed: number,
    flapSpeed = 14,
  ) {
    const { ctx } = this;
    const { r } = this.layout;
    const flap = Math.sin(this.time * flapSpeed + seed);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(dir, 1);

    // feet, gripping the sign strings
    ctx.strokeStyle = p.beak;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-r * 0.2, r * 0.7);
    ctx.lineTo(-r * 0.2, r * 0.85);
    ctx.moveTo(r * 0.2, r * 0.7);
    ctx.lineTo(r * 0.2, r * 0.85);
    ctx.stroke();

    // tail fan
    ctx.fillStyle = p.dark;
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, 0);
    ctx.lineTo(-r * 1.35, -r * 0.45);
    ctx.lineTo(-r * 1.25, r * 0.05);
    ctx.lineTo(-r * 1.4, r * 0.4);
    ctx.closePath();
    ctx.fill();

    // far wing, behind the body
    ctx.fillStyle = p.dark;
    ctx.save();
    ctx.translate(-r * 0.05, -r * 0.25);
    ctx.rotate(-0.5 - flap * 0.7);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.45, r * 0.32, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // body
    const body = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.1);
    body.addColorStop(0, p.wing);
    body.addColorStop(1, p.body);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();

    // belly
    ctx.fillStyle = p.belly;
    ctx.beginPath();
    ctx.ellipse(r * 0.22, r * 0.3, r * 0.58, r * 0.45, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // head tuft
    ctx.strokeStyle = p.dark;
    ctx.lineWidth = Math.max(2, r * 0.09);
    ctx.beginPath();
    ctx.moveTo(r * 0.1, -r * 0.8);
    ctx.quadraticCurveTo(r * 0.05, -r * 1.15, r * 0.35, -r * 1.1);
    ctx.moveTo(r * 0.22, -r * 0.8);
    ctx.quadraticCurveTo(r * 0.3, -r * 1.05, r * 0.55, -r * 0.95);
    ctx.stroke();

    // beak
    ctx.fillStyle = p.beak;
    ctx.beginPath();
    ctx.moveTo(r * 0.82, -r * 0.2);
    ctx.lineTo(r * 1.28, -r * 0.05);
    ctx.lineTo(r * 0.82, r * 0.1);
    ctx.closePath();
    ctx.fill();

    // eye
    const ex = r * 0.45;
    const ey = -r * 0.25;
    if (face === "dizzy") {
      ctx.strokeStyle = "#2a1410";
      ctx.lineWidth = Math.max(2, r * 0.08);
      const s = r * 0.14;
      ctx.beginPath();
      ctx.moveTo(ex - s, ey - s);
      ctx.lineTo(ex + s, ey + s);
      ctx.moveTo(ex + s, ey - s);
      ctx.lineTo(ex - s, ey + s);
      ctx.stroke();
    } else if (face === "happy") {
      ctx.strokeStyle = "#2a1410";
      ctx.lineWidth = Math.max(2, r * 0.08);
      ctx.beginPath();
      ctx.arc(ex, ey + r * 0.05, r * 0.14, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(ex, ey, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2a1410";
      ctx.beginPath();
      ctx.arc(ex + r * 0.05, ey + r * 0.02, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(ex + r * 0.09, ey - r * 0.04, r * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }

    // blush
    ctx.fillStyle = "rgba(255,110,140,0.45)";
    ctx.beginPath();
    ctx.ellipse(r * 0.42, r * 0.1, r * 0.15, r * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    // near wing, flapping
    ctx.fillStyle = p.wing;
    ctx.strokeStyle = p.dark;
    ctx.lineWidth = 1.5;
    ctx.save();
    ctx.translate(-r * 0.15, -r * 0.05);
    ctx.rotate(-0.25 - flap * 0.85);
    ctx.beginPath();
    ctx.ellipse(-r * 0.15, -r * 0.35, r * 0.34, r * 0.62, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  private drawGhosts(dt: number) {
    const { r } = this.layout;
    this.ghosts.forEach((g) => {
      if (!g.active) return;
      g.life += dt;
      const { bird } = g;
      if (g.kind === "pop") {
        // the bird is gone in the burst; its word floats up, glowing
        g.y += g.vy * dt;
        const alpha = Math.max(0, 1 - g.life / 0.9);
        if (alpha <= 0) {
          g.active = false;
          return;
        }
        this.drawSign(g.x, g.y, bird.word, 0, 0, alpha, alpha);
        return;
      }
      if (g.kind === "fall") {
        g.vy += 900 * dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.rot += g.vrot * dt;
        if (g.y > this.height + r * 4) {
          g.active = false;
          return;
        }
        const hurt = g.life < 0.6 && Math.floor(g.life * 12) % 2 === 0;
        const palette = hurt ? HURT_PALETTE : PALETTES[bird.palette];
        this.drawSign(g.x, g.y, bird.word, g.vx * 3, g.rot, 1);
        this.drawBird(g.x, g.y, bird.dir, palette, g.rot, "dizzy", 1, 0, 3);
        // dizzy stars circling its head
        if (g.life < 1) {
          const { ctx } = this;
          ctx.fillStyle = GOLD;
          for (let i = 0; i < 3; i++) {
            const a = this.time * 6 + (i / 3) * Math.PI * 2;
            this.starPath(
              g.x + Math.cos(a) * r * 0.9,
              g.y - r * 1.05 + Math.sin(a) * r * 0.25,
              r * 0.18,
            );
            ctx.fill();
          }
        }
        return;
      }
      // flee: up and away, flapping hard
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      const alpha = Math.max(0, 1 - g.life / 0.8);
      if (alpha <= 0) {
        g.active = false;
        return;
      }
      this.drawSign(g.x, g.y, bird.word, g.vx, 0, alpha);
      this.drawBird(g.x, g.y, bird.dir, PALETTES[bird.palette], -0.3 * bird.dir, "happy", alpha, 0, 26);
    });
  }

  private drawBullets(engine: ShooterEngine) {
    const { ctx } = this;
    const size = Math.max(5, this.layout.r * 0.24);
    engine.bullets.forEach((bullet) => {
      // fading trail
      ctx.lineCap = "round";
      bullet.trail.forEach((point, i) => {
        const next = bullet.trail[i + 1] ?? bullet;
        const k = (i + 1) / bullet.trail.length;
        ctx.strokeStyle = `rgba(255,208,77,${k * 0.7})`;
        ctx.lineWidth = size * 1.4 * k;
        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
        ctx.lineTo(next.x, next.y);
        ctx.stroke();
      });
      const orb = ctx.createRadialGradient(bullet.x, bullet.y, 0, bullet.x, bullet.y, size * 2.2);
      orb.addColorStop(0, "rgba(255,255,230,1)");
      orb.addColorStop(0.35, "rgba(255,208,77,0.95)");
      orb.addColorStop(1, "rgba(255,120,40,0)");
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, size * 2.2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  private drawCannon(dt: number, angle: number) {
    const { ctx } = this;
    const { cannonX: x, cannonY: y, barrel, r } = this.layout;
    const width = Math.max(18, r * 0.95);
    this.cannon.recoil *= Math.pow(0.0005, dt);
    this.cannon.muzzle = Math.max(0, this.cannon.muzzle - dt * 8);

    // barrel
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.translate(-this.cannon.recoil * r * 0.35, 0);
    const metal = ctx.createLinearGradient(0, -width / 2, 0, width / 2);
    metal.addColorStop(0, "#ff5a5f");
    metal.addColorStop(0.5, RED);
    metal.addColorStop(1, RED_DEEP);
    ctx.fillStyle = metal;
    roundRect(ctx, 0, -width / 2, barrel, width, width * 0.3);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.fillRect(barrel * 0.35, -width / 2, barrel * 0.08, width);
    roundRect(ctx, barrel - width * 0.3, -width * 0.62, width * 0.4, width * 1.24, width * 0.12);
    ctx.fill();

    // muzzle flash
    if (this.cannon.muzzle > 0) {
      const m = this.cannon.muzzle;
      ctx.fillStyle = `rgba(255,230,120,${m})`;
      this.starPath(barrel + width * 0.5, 0, width * (0.6 + m * 0.6));
      ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${m})`;
      ctx.beginPath();
      ctx.arc(barrel + width * 0.35, 0, width * 0.3 * m, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // base: a golden mount with a 福 seal
    const baseR = width * 1.05;
    ctx.fillStyle = "#8a5532";
    ctx.beginPath();
    ctx.ellipse(x, y + baseR * 0.75, baseR * 1.7, baseR * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    const mount = ctx.createRadialGradient(x - baseR * 0.3, y - baseR * 0.3, 0, x, y, baseR * 1.2);
    mount.addColorStop(0, "#ffe58a");
    mount.addColorStop(1, "#d99a00");
    ctx.fillStyle = mount;
    ctx.beginPath();
    ctx.arc(x, y, baseR, Math.PI, 0);
    ctx.lineTo(x + baseR, y + baseR * 0.7);
    ctx.lineTo(x - baseR, y + baseR * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = RED_DEEP;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = RED_DEEP;
    ctx.beginPath();
    ctx.arc(x, y + baseR * 0.05, baseR * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.font = `800 ${baseR * 0.6}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("福", x, y + baseR * 0.08);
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
      if (p.life >= p.maxLife) {
        p.active = false;
        return;
      }
      if (p.drag) {
        const k = Math.exp(-p.drag * dt);
        p.vx *= k;
        p.vy *= k;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      const t = p.life / p.maxLife;
      const alpha = 1 - t * t;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      switch (p.kind) {
        case "feather":
          // a feather sways as it drifts down
          ctx.rotate(Math.sin(p.life * 6) * 0.6);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.45, p.size * 1.3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.7)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 1.2);
          ctx.lineTo(0, p.size * 1.4);
          ctx.stroke();
          break;
        case "coin":
          ctx.scale(Math.abs(Math.cos(p.life * 9)) + 0.15, 1);
          ctx.fillStyle = GOLD;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#c98a00";
          ctx.lineWidth = 1.5;
          ctx.stroke();
          break;
        case "spark":
          ctx.fillStyle = p.color;
          this.starPath(0, 0, p.size);
          ctx.fill();
          break;
        case "smoke": {
          const s = p.size * (1 + t * 1.5);
          ctx.globalAlpha = alpha * 0.6;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, s, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "confetti":
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          break;
      }
      ctx.restore();
    });
  }

  private drawRings(dt: number) {
    const { ctx } = this;
    this.rings.forEach((ring) => {
      if (!ring.active) return;
      ring.life += dt;
      const t = ring.life / ring.maxLife;
      if (t >= 1) {
        ring.active = false;
        return;
      }
      ctx.strokeStyle = ring.color;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = 6 * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius * (0.3 + t * 0.9), 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
  }

  private drawTexts(dt: number) {
    const { ctx } = this;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    this.texts.forEach((item) => {
      if (!item.active) return;
      item.life += dt;
      const t = item.life / item.maxLife;
      if (t >= 1) {
        item.active = false;
        return;
      }
      const y = item.y - 50 * t;
      const scale = t < 0.15 ? 0.6 + (t / 0.15) * 0.6 : 1.2 - Math.min(0.2, t);
      ctx.globalAlpha = t > 0.6 ? (1 - t) / 0.4 : 1;
      ctx.font = `800 ${item.size * scale}px ${FONT}`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(60,20,10,0.6)";
      ctx.strokeText(item.text, item.x, y);
      ctx.fillStyle = item.color;
      ctx.fillText(item.text, item.x, y);
      ctx.globalAlpha = 1;
    });
  }

  private drawBanner(dt: number) {
    const banner = this.banner;
    if (banner.life >= banner.maxLife || !banner.text) return;
    banner.life += dt;
    const t = banner.life;
    // pop in with an overshoot, hold, then fade out
    const intro = Math.min(1, t / 0.35);
    const back = 1 + 2.4 * Math.pow(intro - 1, 3) + 1.4 * Math.pow(intro - 1, 2);
    const fadeStart = banner.maxLife - 0.3;
    const alpha = t > fadeStart ? Math.max(0, 1 - (t - fadeStart) / 0.3) : 1;
    const scale = banner.size * (0.3 + 0.7 * back) * (t > fadeStart ? 1 + (t - fadeStart) * 0.3 : 1);

    const { ctx } = this;
    const size = Math.max(26, Math.min(52, this.width * 0.075));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(this.width / 2, this.height * 0.4);
    ctx.scale(scale, scale);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${size}px ${FONT}`;
    ctx.lineWidth = 7;
    ctx.lineJoin = "round";
    ctx.strokeStyle = RED_DEEP;
    ctx.strokeText(banner.text, 0, 0, this.width * 0.9);
    ctx.fillStyle = banner.color;
    ctx.fillText(banner.text, 0, 0, this.width * 0.9);
    ctx.restore();
  }

  private drawCrosshair(dt: number, engine: ShooterEngine) {
    const pointer = this.pointer;
    pointer.pulse = Math.max(0, pointer.pulse - dt * 4);
    // on touch the sight only shows briefly where you tapped
    if (!pointer.mouse) pointer.alpha = Math.max(0, pointer.alpha - dt * 2.5);
    if (pointer.alpha <= 0.01) return;

    const { ctx } = this;
    const onBird = !!engine.birdAt(pointer.x, pointer.y);
    const base = Math.max(14, this.layout.r * 0.6);
    const radius = base * (1 + pointer.pulse * 0.5) * (onBird ? 0.85 + Math.sin(this.time * 10) * 0.08 : 1);
    const color = onBird ? RED : "#ffffff";

    ctx.save();
    ctx.globalAlpha = pointer.alpha;
    ctx.translate(pointer.x, pointer.y);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(40,20,10,0.45)";
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.moveTo(Math.cos(a) * radius * 0.55, Math.sin(a) * radius * 0.55);
      ctx.lineTo(Math.cos(a) * radius * 1.35, Math.sin(a) * radius * 1.35);
    }
    ctx.stroke();
    ctx.fillStyle = onBird ? RED : GOLD;
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
