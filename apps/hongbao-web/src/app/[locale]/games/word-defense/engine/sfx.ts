/**
 * Tiny synthesized arcade sounds (Web Audio), so the game ships no audio
 * files. The context is created on the first user gesture - browsers block
 * audio before one.
 */

type TSfx = "hit" | "wrong" | "miss" | "gameover" | "tick" | "shoot";

export class Sfx {
  private ctx: AudioContext | null = null;
  muted = false;

  /** Call from a click / key handler before the first sound. */
  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  private tone(
    freq: number,
    start: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    endFreq?: number,
  ) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t0 = ctx.currentTime + start;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq)
      osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  play(name: TSfx, combo = 1) {
    if (this.muted || !this.ctx || this.ctx.state !== "running") return;
    switch (name) {
      case "hit": {
        // pitch climbs with the streak - the classic "combo ladder"
        const base = 520 * Math.pow(2, Math.min(combo - 1, 12) / 12);
        this.tone(base, 0, 0.12, "square", 0.06);
        this.tone(base * 1.5, 0.06, 0.18, "square", 0.05);
        this.tone(base * 2, 0.12, 0.22, "triangle", 0.05);
        break;
      }
      case "wrong":
        this.tone(220, 0, 0.18, "sawtooth", 0.05, 140);
        break;
      case "miss":
        this.tone(180, 0, 0.45, "sawtooth", 0.07, 50);
        this.tone(90, 0.02, 0.5, "square", 0.04, 40);
        break;
      case "gameover":
        [392, 330, 262, 196].forEach((f, i) =>
          this.tone(f, i * 0.16, 0.3, "triangle", 0.07),
        );
        break;
      case "tick":
        this.tone(880, 0, 0.08, "square", 0.04);
        break;
      case "shoot":
        this.tone(960, 0, 0.09, "square", 0.03, 320);
        break;
    }
  }

  dispose() {
    void this.ctx?.close();
    this.ctx = null;
  }
}
