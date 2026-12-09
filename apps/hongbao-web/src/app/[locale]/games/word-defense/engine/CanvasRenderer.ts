import type {
  TEngineEvent,
  TFallingWord,
} from "@/app/[locale]/games/word-defense/engine/types";

/**
 * Draws the play field onto a canvas. It reads the engine's falling word each
 * frame and turns engine events into effects (bursts, shake, floating score),
 * but never changes game state. All effect objects come from fixed pools so a
 * long run allocates nothing per frame.
 */

const FONT = `"MiSans", "PingFang SC", "Noto Sans SC", system-ui, sans-serif`;
const GOLD = "#ffd04d";
const GOLD_DEEP = "#e6b93c";
const RED = "#f5222d";
const RED_DEEP = "#b71c1c";

type TParticle = {
  active: boolean;
  kind: "coin" | "paper" | "spark" | "smoke";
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
  maxRadius: number;
};

type TStar = {
  x: number;
  y: number;
  r: number;
  twinkle: number;
  speed: number;
};

const PARTICLE_POOL = 360;
const TEXT_POOL = 12;
const RING_POOL = 8;
const PAPER_COLORS = [RED, "#ff5c5c", GOLD, "#ffe8a3", "#ff7a26"];

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private time = 0;

  private particles: TParticle[] = [];
  private texts: TFloatText[] = [];
  private rings: TRing[] = [];
  private stars: TStar[] = [];

  private shake = 0;
  private flash = 0;
  private flashColor = "255,255,255";
  private dangerPulse = 0;
  private background: CanvasGradient | null = null;

  /** Drop shadows and a few extras are skipped on small / low-power screens. */
  private lowFx = false;

  constructor(private canvas: HTMLCanvasElement) {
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
        maxRadius: 100,
      });
    }
    for (let i = 0; i < 70; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: rand(0.4, 1.6),
        twinkle: Math.random() * Math.PI * 2,
        speed: rand(0.004, 0.02),
      });
    }
  }

  /** Match the canvas backing store to its CSS box. */
  resize(width: number, height: number) {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, Math.floor(width));
    this.height = Math.max(1, Math.floor(height));
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.lowFx = this.width * this.height < 260_000;

    const g = this.ctx.createLinearGradient(0, 0, 0, this.height);
    g.addColorStop(0, "#1a0607");
    g.addColorStop(0.55, "#3d0f0f");
    g.addColorStop(1, "#661a1a");
    this.background = g;
  }

  /** Size of the hongbao envelope, scaled to the field. */
  private envelopeSize() {
    const w = Math.min(Math.max(this.width * 0.3, 104), 170);
    return { w, h: w * 1.18 };
  }

  /** Field units -> pixels. y = 0 has the envelope fully on screen at the top. */
  private fieldPos(x: number, y: number) {
    const { h } = this.envelopeSize();
    const top = h * 0.5 + 12;
    const bottom = this.groundY() - h * 0.5;
    return { px: x * this.width, py: top + y * (bottom - top) };
  }

  private groundY() {
    return this.height - Math.max(28, this.height * 0.07);
  }

  // ---------------------------------------------------------------- events

  onEvent(event: TEngineEvent) {
    switch (event.type) {
      case "hit": {
        const { px, py } = this.fieldPos(event.x, event.y);
        this.burst(px, py, event.combo);
        this.addRing(px, py, GOLD, this.envelopeSize().w * 1.6, 0.55);
        if (event.combo >= 5)
          this.addRing(px, py, RED, this.envelopeSize().w * 2.3, 0.75);
        this.addText(`+${event.gained}`, px, py - 20, GOLD, 30);
        if (event.combo >= 2) {
          this.addText(`连击 ×${event.combo}`, px, py + 26, "#ffffff", 18);
        }
        this.shake = Math.max(this.shake, Math.min(4 + event.combo, 12));
        this.flash = 0.18;
        this.flashColor = "255,208,77";
        break;
      }
      case "wrong": {
        const { px, py } = this.fieldPos(event.x, event.y);
        this.shake = Math.max(this.shake, 5);
        this.addText("✕", px, py, "#ff5c5c", 44);
        for (let i = 0; i < 10; i++) {
          this.spawn(
            "spark",
            px,
            py,
            rand(-160, 160),
            rand(-160, 40),
            0.4,
            rand(2, 4),
            "#ff5c5c",
          );
        }
        break;
      }
      case "miss": {
        const px = event.x * this.width;
        const py = this.groundY();
        this.shake = 16;
        this.flash = 0.45;
        this.flashColor = "245,34,45";
        for (let i = 0; i < 26; i++) {
          this.spawn(
            "smoke",
            px + rand(-50, 50),
            py,
            rand(-60, 60),
            rand(-120, -30),
            rand(0.7, 1.2),
            rand(14, 26),
            "rgba(40,10,10,1)",
          );
        }
        for (let i = 0; i < 18; i++) {
          this.spawn(
            "spark",
            px,
            py,
            rand(-260, 260),
            rand(-320, -60),
            rand(0.4, 0.8),
            rand(2, 4),
            "#ff7a26",
          );
        }
        this.addText("−1 ♥", px, py - 60, "#ff5c5c", 26);
        break;
      }
      default:
        break;
    }
  }

  private burst(x: number, y: number, combo: number) {
    const scale = Math.min(1 + combo * 0.08, 1.8);
    const coins = Math.round((this.lowFx ? 14 : 22) * scale);
    const papers = Math.round((this.lowFx ? 18 : 30) * scale);
    for (let i = 0; i < coins; i++) {
      const a = rand(0, Math.PI * 2);
      const s = rand(180, 460) * scale;
      this.spawn(
        "coin",
        x,
        y,
        Math.cos(a) * s,
        Math.sin(a) * s - 120,
        rand(0.7, 1.2),
        rand(5, 9),
        GOLD,
      );
    }
    for (let i = 0; i < papers; i++) {
      const a = rand(0, Math.PI * 2);
      const s = rand(120, 380) * scale;
      this.spawn(
        "paper",
        x,
        y,
        Math.cos(a) * s,
        Math.sin(a) * s - 80,
        rand(0.8, 1.5),
        rand(5, 10),
        PAPER_COLORS[i % PAPER_COLORS.length],
      );
    }
    for (let i = 0; i < 16; i++) {
      const a = rand(0, Math.PI * 2);
      const s = rand(260, 620);
      this.spawn(
        "spark",
        x,
        y,
        Math.cos(a) * s,
        Math.sin(a) * s,
        rand(0.25, 0.5),
        rand(1.5, 3),
        "#fff4d6",
      );
    }
  }

  private spawn(
    kind: TParticle["kind"],
    x: number,
    y: number,
    vx: number,
    vy: number,
    life: number,
    size: number,
    color: string,
  ) {
    const p = this.particles.find((it) => !it.active);
    if (!p) return;
    p.active = true;
    p.kind = kind;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.life = life;
    p.maxLife = life;
    p.size = size;
    p.rot = rand(0, Math.PI * 2);
    p.vrot = rand(-12, 12);
    p.color = color;
  }

  private addText(
    text: string,
    x: number,
    y: number,
    color: string,
    size: number,
  ) {
    const t = this.texts.find((it) => !it.active);
    if (!t) return;
    Object.assign(t, {
      active: true,
      text,
      x,
      y,
      life: 0.9,
      maxLife: 0.9,
      color,
      size,
    });
  }

  private addRing(
    x: number,
    y: number,
    color: string,
    maxRadius: number,
    life: number,
  ) {
    const r = this.rings.find((it) => !it.active);
    if (!r) return;
    Object.assign(r, {
      active: true,
      x,
      y,
      life,
      maxLife: life,
      color,
      maxRadius,
    });
  }

  /** Clears every effect, e.g. when a new game starts. */
  reset() {
    this.particles.forEach((p) => (p.active = false));
    this.texts.forEach((t) => (t.active = false));
    this.rings.forEach((r) => (r.active = false));
    this.shake = 0;
    this.flash = 0;
  }

  // ---------------------------------------------------------------- frame

  render(falling: TFallingWord | null, dt: number) {
    const ctx = this.ctx;
    this.time += dt;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // screen shake decays exponentially - quick jolt, smooth settle
    this.shake *= Math.pow(0.0008, dt);
    const sx = this.shake > 0.3 ? rand(-this.shake, this.shake) : 0;
    const sy = this.shake > 0.3 ? rand(-this.shake, this.shake) : 0;

    ctx.fillStyle = this.background ?? "#2a0a0a";
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.save();
    ctx.translate(sx, sy);

    this.drawStars(dt);
    this.drawLanterns();

    // ground danger glow grows as the word nears the bottom
    const danger = falling ? Math.max(0, (falling.y - 0.55) / 0.45) : 0;
    this.dangerPulse += dt * (4 + danger * 8);
    this.drawGround(danger);

    if (falling) this.drawFalling(falling);

    this.drawRings(dt);
    this.drawParticles(dt);
    this.drawTexts(dt);
    ctx.restore();

    if (this.flash > 0) {
      ctx.fillStyle = `rgba(${this.flashColor},${Math.min(this.flash, 0.5)})`;
      ctx.fillRect(0, 0, this.width, this.height);
      this.flash = Math.max(0, this.flash - dt * 1.6);
    }
  }

  private drawStars(dt: number) {
    const ctx = this.ctx;
    ctx.fillStyle = "#ffe8a3";
    for (const s of this.stars) {
      s.y += s.speed * dt;
      if (s.y > 1) s.y -= 1;
      s.twinkle += dt * 2;
      ctx.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(s.twinkle));
      ctx.beginPath();
      ctx.arc(s.x * this.width, s.y * this.height * 0.8, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawLanterns() {
    const ctx = this.ctx;
    const size = Math.min(Math.max(this.width * 0.05, 18), 34);
    // kept clear of the HUD corners
    const spots = this.width < 520 ? [0.3, 0.7] : [0.26, 0.38, 0.62, 0.74];
    spots.forEach((fx, i) => {
      const anchorX = fx * this.width;
      const len = size * (1.4 + (i % 2) * 0.9);
      const swing = Math.sin(this.time * 1.3 + i * 1.7) * 0.12;
      ctx.save();
      ctx.translate(anchorX, 0);
      ctx.rotate(swing);
      ctx.strokeStyle = "rgba(255,208,77,0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, len);
      ctx.stroke();

      ctx.translate(0, len + size * 0.6);
      if (!this.lowFx) {
        ctx.shadowColor = "rgba(245,34,45,0.8)";
        ctx.shadowBlur = 24;
      }
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.62, size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = GOLD_DEEP;
      ctx.fillRect(-size * 0.32, -size * 0.62, size * 0.64, size * 0.14);
      ctx.fillRect(-size * 0.32, size * 0.48, size * 0.64, size * 0.14);
      ctx.strokeStyle = "rgba(255,208,77,0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.28, size * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.moveTo(0, size * 0.62);
      ctx.lineTo(0, size * 1.05);
      ctx.stroke();
      ctx.restore();
    });
  }

  private drawGround(danger: number) {
    const ctx = this.ctx;
    const gy = this.groundY();
    const pulse = 0.5 + 0.5 * Math.sin(this.dangerPulse);
    const glow = 0.15 + danger * (0.45 + pulse * 0.35);

    const g = ctx.createLinearGradient(0, gy - 90, 0, gy);
    g.addColorStop(0, "rgba(245,34,45,0)");
    g.addColorStop(1, `rgba(245,34,45,${glow})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, gy - 90, this.width, 90);

    // city wall crenellations
    ctx.fillStyle = "#2a0a0a";
    ctx.fillRect(0, gy, this.width, this.height - gy);
    const merlon = 22;
    for (let x = 0; x < this.width; x += merlon * 2) {
      ctx.fillRect(x, gy - 8, merlon, 8);
    }
    ctx.strokeStyle = `rgba(255,208,77,${0.35 + danger * 0.5})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(this.width, gy);
    ctx.stroke();
  }

  private drawFalling(f: TFallingWord) {
    const ctx = this.ctx;
    const { w, h } = this.envelopeSize();
    const { px, py } = this.fieldPos(f.x, f.y);

    // spawn pop: overshoot then settle
    const t = Math.min(f.age / 0.35, 1);
    const pop = t < 1 ? 1 + Math.sin(t * Math.PI) * 0.18 - (1 - t) * 0.4 : 1;
    const hurtShake =
      f.hurt > 0 ? Math.sin(f.age * 80) * 6 * (f.hurt / 0.35) : 0;
    const tilt = Math.sin(f.age * 2.2 + f.wobble) * 0.05;

    // motion trail
    ctx.save();
    const trail = ctx.createLinearGradient(px, py - h * 1.4, px, py - h * 0.4);
    trail.addColorStop(0, "rgba(255,208,77,0)");
    trail.addColorStop(1, "rgba(255,208,77,0.22)");
    ctx.fillStyle = trail;
    ctx.beginPath();
    ctx.moveTo(px - w * 0.32, py - h * 0.45);
    ctx.lineTo(px + w * 0.32, py - h * 0.45);
    ctx.lineTo(px, py - h * 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(px + hurtShake, py);
    ctx.rotate(tilt);
    ctx.scale(pop, pop);

    if (!this.lowFx) {
      ctx.shadowColor =
        f.hurt > 0 ? "rgba(255,60,60,0.9)" : "rgba(255,208,77,0.55)";
      ctx.shadowBlur = 28;
    }

    // envelope body
    const body = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    body.addColorStop(0, f.hurt > 0 ? "#ff5c5c" : RED);
    body.addColorStop(1, RED_DEEP);
    ctx.fillStyle = body;
    roundRect(ctx, -w / 2, -h / 2, w, h, w * 0.1);
    ctx.fill();
    ctx.shadowBlur = 0;

    // flap
    ctx.fillStyle = "rgba(0,0,0,0.14)";
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 4, -h / 2 + 4);
    ctx.quadraticCurveTo(0, -h / 2 + h * 0.36, w / 2 - 4, -h / 2 + 4);
    ctx.closePath();
    ctx.fill();

    // gold frame
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    roundRect(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, w * 0.07);
    ctx.stroke();

    // seal
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(0, -h / 2 + h * 0.3, w * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = RED_DEEP;
    ctx.font = `700 ${Math.round(w * 0.1)}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("福", 0, -h / 2 + h * 0.3 + 1);

    // the word - shrinks to fit long words
    const chars = Array.from(f.word.hanzi).length;
    const fontSize = Math.min(w * 0.42, (w * 0.86) / Math.max(chars, 1));
    ctx.font = `700 ${Math.round(fontSize)}px ${FONT}`;
    ctx.fillStyle = "#fff4d6";
    ctx.fillText(f.word.hanzi, 0, h * 0.12, w * 0.9);

    ctx.restore();
  }

  private drawRings(dt: number) {
    const ctx = this.ctx;
    for (const r of this.rings) {
      if (!r.active) continue;
      r.life -= dt;
      if (r.life <= 0) {
        r.active = false;
        continue;
      }
      const t = 1 - r.life / r.maxLife;
      const eased = 1 - Math.pow(1 - t, 3);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = 6 * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.maxRadius * eased, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  private drawParticles(dt: number) {
    const ctx = this.ctx;
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      const alpha = Math.min(1, p.life / (p.maxLife * 0.5));

      switch (p.kind) {
        case "coin":
          p.vy += 900 * dt;
          p.vx *= Math.pow(0.4, dt);
          break;
        case "paper":
          p.vy += 260 * dt;
          p.vx *= Math.pow(0.15, dt);
          p.vy *= Math.pow(0.35, dt);
          p.vx += Math.sin(p.rot) * 30 * dt;
          break;
        case "spark":
          p.vx *= Math.pow(0.05, dt);
          p.vy *= Math.pow(0.05, dt);
          break;
        case "smoke":
          p.vx *= Math.pow(0.3, dt);
          p.vy *= Math.pow(0.5, dt);
          p.size += 18 * dt;
          break;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;

      ctx.globalAlpha = p.kind === "smoke" ? alpha * 0.45 : alpha;
      ctx.fillStyle = p.color;
      if (p.kind === "coin") {
        // a spinning coin: squash its width by the spin angle
        const squash = Math.abs(Math.cos(p.rot));
        ctx.beginPath();
        ctx.ellipse(
          p.x,
          p.y,
          p.size * Math.max(squash, 0.15),
          p.size,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.fillStyle = GOLD_DEEP;
        ctx.fillRect(
          p.x - p.size * 0.2 * squash,
          p.y - p.size * 0.2,
          p.size * 0.4 * squash,
          p.size * 0.4,
        );
      } else if (p.kind === "paper") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(
          -p.size / 2,
          -p.size / 4,
          p.size,
          (p.size / 2) * Math.abs(Math.sin(p.rot * 1.3)) + 1,
        );
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawTexts(dt: number) {
    const ctx = this.ctx;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const t of this.texts) {
      if (!t.active) continue;
      t.life -= dt;
      if (t.life <= 0) {
        t.active = false;
        continue;
      }
      const k = 1 - t.life / t.maxLife;
      const scale =
        k < 0.15
          ? 0.6 + (k / 0.15) * 0.6
          : 1.2 - Math.min((k - 0.15) * 0.6, 0.2);
      t.y -= 50 * dt;
      ctx.globalAlpha = Math.min(1, t.life / (t.maxLife * 0.4));
      ctx.font = `800 ${Math.round(t.size * scale)}px ${FONT}`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(42,10,10,0.85)";
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }
}

/** Rounded rectangle path (kept local: `ctx.roundRect` is missing on older Safari). */
export const roundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};
