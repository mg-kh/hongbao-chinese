"use client";

import { Sfx } from "@/app/[locale]/games/word-defense/engine/sfx";
import type { TShooterResult } from "@/app/[locale]/games/word-shooter/components/WordShooterPage/useContainer";
import { ShooterEngine } from "@/app/[locale]/games/word-shooter/engine/ShooterEngine";
import { ShooterRenderer } from "@/app/[locale]/games/word-shooter/engine/ShooterRenderer";
import type {
  TShooterEvent,
  TShooterSettings,
  TShooterStats,
  TVocab,
} from "@/app/[locale]/games/word-shooter/engine/types";
import gsap from "gsap";
import { useLocale, useTranslations } from "next-intl";
import type React from "react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/** Longest frame step - after a tab switch or jank, never jump ahead. */
const MAX_DT = 1 / 20;
/** Lets the end banner play before the results screen takes over. */
const GAME_OVER_DELAY = 1800;
/** The clock turns red and ticks for the last few seconds. */
const HURRY_SECONDS = 10;

/** Pointer position in the canvas's CSS pixels. */
const localPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
};

/** 75 -> "1:15". */
const formatClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

interface Args {
  vocab: TVocab[];
  settings: TShooterSettings;
  onGameOver: (result: TShooterResult) => void;
}

/**
 * Wires the engine, the canvas renderer, sound and the DOM together. The
 * requestAnimationFrame loop never touches React state: per-frame work goes to
 * the canvas, and stats go straight into HUD elements through refs. React only
 * re-renders when the question changes or the game pauses.
 */
const useContainer = ({ vocab, settings, onGameOver }: Args) => {
  const t = useTranslations("Games.WordShooter");
  const locale = useLocale();

  const fieldRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countdownRef = useRef<HTMLDivElement>(null);
  const questionRef = useRef<HTMLDivElement>(null);
  // HUD elements - the loop writes into them directly
  const scoreRef = useRef<HTMLSpanElement>(null);
  const livesRef = useRef<HTMLDivElement>(null);
  const comboRef = useRef<HTMLDivElement>(null);
  const comboValueRef = useRef<HTMLSpanElement>(null);
  const levelValueRef = useRef<HTMLSpanElement>(null);
  const timeRef = useRef<HTMLDivElement>(null);
  const timeValueRef = useRef<HTMLSpanElement>(null);
  const timeBarRef = useRef<HTMLDivElement>(null);

  const engineRef = useRef<ShooterEngine | null>(null);
  const rendererRef = useRef<ShooterRenderer | null>(null);
  const sfxRef = useRef<Sfx | null>(null);
  const pausedRef = useRef(false);
  const countingDownRef = useRef(true);
  // read once: a deck refetch mid-game must not restart the run
  const vocabRef = useRef(vocab);
  const settingsRef = useRef(settings);
  const onGameOverRef = useRef(onGameOver);
  useEffect(() => {
    onGameOverRef.current = onGameOver;
  }, [onGameOver]);
  // the canvas prints a few words; keep the latest translations at hand
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  }, [t]);

  const [question, setQuestion] = useState<TVocab | null>(null);
  const [paused, setPaused] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(3);
  const [muted, setMuted] = useState(false);

  // ---------------------------------------------------------- HUD writers

  const scoreTween = useRef({ value: 0 });
  const writeStats = useCallback((stats: TShooterStats) => {
    const scoreEl = scoreRef.current;
    if (scoreEl) {
      gsap.to(scoreTween.current, {
        value: stats.score,
        duration: 0.4,
        ease: "power2.out",
        overwrite: true,
        onUpdate: () => {
          scoreEl.textContent = String(Math.round(scoreTween.current.value));
        },
      });
    }

    if (levelValueRef.current) {
      levelValueRef.current.textContent = String(stats.level);
    }

    const livesEl = livesRef.current;
    if (livesEl) {
      livesEl.setAttribute(
        "aria-label",
        tRef.current("lives_left", { count: stats.lives }),
      );
      livesEl
        .querySelectorAll<HTMLElement>("[data-heart]")
        .forEach((heart, i) => {
          const alive = i < stats.lives;
          const wasAlive = heart.dataset.alive === "true";
          heart.dataset.alive = String(alive);
          if (wasAlive && !alive) {
            gsap.fromTo(
              heart,
              { scale: 1.8, rotate: -20 },
              { scale: 1, rotate: 0, duration: 0.5, ease: "back.out(3)" },
            );
          }
        });
    }

    const comboEl = comboRef.current;
    if (comboEl && comboValueRef.current) {
      if (stats.combo >= 2) {
        comboValueRef.current.textContent = `×${stats.combo}`;
        gsap.fromTo(
          comboEl,
          { scale: 1.45, autoAlpha: 1 },
          { scale: 1, duration: 0.35, ease: "back.out(3)", overwrite: true },
        );
      } else if (gsap.getProperty(comboEl, "autoAlpha") !== 0) {
        gsap.to(comboEl, {
          autoAlpha: 0,
          scale: 0.8,
          duration: 0.2,
          overwrite: true,
        });
      }
    }
  }, []);

  const writeTime = useCallback((secondsLeft: number) => {
    if (timeValueRef.current) {
      timeValueRef.current.textContent = formatClock(secondsLeft);
    }
    const el = timeRef.current;
    if (!el) return;
    const hurry = secondsLeft <= HURRY_SECONDS;
    el.setAttribute("data-hurry", String(hurry));
    if (hurry && secondsLeft > 0 && engineRef.current?.running) {
      gsap.fromTo(
        el,
        { scale: 1.2 },
        { scale: 1, duration: 0.4, ease: "back.out(3)" },
      );
      if (secondsLeft <= 5) sfxRef.current?.play("tick");
    }
  }, []);

  /** A bright pop on a right answer, a shake on a wrong one. */
  const reactQuestion = useCallback((kind: "hit" | "wrong") => {
    const el = questionRef.current;
    if (!el) return;
    if (kind === "hit") {
      gsap.fromTo(
        el,
        { scale: 1.05, filter: "brightness(1.35)" },
        {
          scale: 1,
          filter: "brightness(1)",
          duration: 0.45,
          ease: "back.out(3)",
          overwrite: true,
          clearProps: "filter",
        },
      );
    } else {
      gsap.fromTo(
        el,
        { x: -10 },
        { x: 0, duration: 0.5, ease: "elastic.out(1.2,0.25)" },
      );
    }
  }, []);

  // ---------------------------------------------------------- game setup

  useEffect(() => {
    const canvas = canvasRef.current;
    const field = fieldRef.current;
    if (!canvas || !field) return;

    const engine = new ShooterEngine();
    const renderer = new ShooterRenderer(
      canvas,
      {
        combo: (combo) => tRef.current("banner_combo", { combo }),
        level: (level) => tRef.current("banner_level", { level }),
        timesUp: tRef.current("times_up"),
        outOfLives: tRef.current("out_of_lives"),
      },
      settingsRef.current.showPinyin,
    );
    const sfx = new Sfx();
    engineRef.current = engine;
    rendererRef.current = renderer;
    sfxRef.current = sfx;

    // the canvas follows its box; the renderer handles device pixel ratio
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      engine.resize(width, height);
      renderer.resize(width, height);
    });
    observer.observe(field);
    const rect = field.getBoundingClientRect();
    engine.resize(rect.width, rect.height);
    renderer.resize(rect.width, rect.height);

    let gameOverTimer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = engine.subscribe((event: TShooterEvent) => {
      renderer.onEvent(event);
      switch (event.type) {
        case "question":
          setQuestion(event.word);
          break;
        case "fire":
          sfx.play("shoot");
          break;
        case "hit":
          sfx.play("hit", event.combo);
          reactQuestion("hit");
          break;
        case "wrong":
          sfx.play("wrong");
          reactQuestion("wrong");
          break;
        case "escape":
          sfx.play("miss");
          break;
        case "stats":
          writeStats(event.stats);
          break;
        case "time":
          writeTime(event.secondsLeft);
          break;
        case "gameover":
          sfx.play("gameover");
          gameOverTimer = setTimeout(
            () =>
              onGameOverRef.current({
                stats: event.stats,
                reason: event.reason,
                reviewWords: event.reviewWords,
              }),
            GAME_OVER_DELAY,
          );
          break;
      }
    });
    engine.setDuration(settingsRef.current.duration);

    // the loop: simulation and drawing only, no React state
    const duration = settingsRef.current.duration;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, MAX_DT);
      last = now;
      if (!pausedRef.current) {
        engine.update(dt);
        renderer.render(dt, engine);
        if (timeBarRef.current && engine.running) {
          timeBarRef.current.style.transform = `scaleX(${engine.timeFraction(duration)})`;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(gameOverTimer);
      observer.disconnect();
      unsubscribe();
      engine.dispose();
      renderer.dispose();
      sfx.dispose();
      engineRef.current = null;
      rendererRef.current = null;
      sfxRef.current = null;
    };
  }, [writeStats, writeTime, reactQuestion]);

  // ---------------------------------------------------------- countdown

  useEffect(() => {
    if (countdown === null) return;
    const el = countdownRef.current;
    if (el) {
      gsap.fromTo(
        el,
        { scale: 2.2, autoAlpha: 0 },
        { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(2)" },
      );
    }
    sfxRef.current?.play("tick");
    const timer = setTimeout(() => {
      if (countdown > 1) {
        setCountdown(countdown - 1);
      } else {
        countingDownRef.current = false;
        setCountdown(null);
        engineRef.current?.start(vocabRef.current);
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [countdown]);

  // each new meaning drops in
  useLayoutEffect(() => {
    if (!question || !questionRef.current) return;
    const text = questionRef.current.querySelectorAll("[data-anim]");
    gsap.fromTo(
      text,
      { y: -14, autoAlpha: 0, scale: 0.92 },
      {
        y: 0,
        autoAlpha: 1,
        scale: 1,
        duration: 0.38,
        stagger: 0.05,
        ease: "back.out(2)",
        overwrite: true,
      },
    );
  }, [question]);

  // ---------------------------------------------------------- controls

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      sfxRef.current?.unlock();
      const engine = engineRef.current;
      const renderer = rendererRef.current;
      if (!engine || !renderer) return;
      e.preventDefault();
      const { x, y } = localPoint(e);
      renderer.pointerDown(x, y, e.pointerType === "mouse");
      if (pausedRef.current || countingDownRef.current) {
        engine.aimAt(x, y);
        return;
      }
      if (!engine.shoot(x, y)) engine.aimAt(x, y);
    },
    [],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (pausedRef.current) return;
      const { x, y } = localPoint(e);
      const mouse = e.pointerType === "mouse";
      // touch only aims while a finger is down
      if (!mouse && e.buttons === 0) return;
      engineRef.current?.aimAt(x, y);
      rendererRef.current?.pointerMove(x, y, mouse);
    },
    [],
  );

  const onPointerLeave = useCallback(() => {
    rendererRef.current?.pointerLeave();
  }, []);

  const setPausedBoth = useCallback((next: boolean) => {
    pausedRef.current = next;
    setPaused(next);
    if (next) engineRef.current?.pause();
    else engineRef.current?.resume();
  }, []);

  const togglePause = useCallback(() => {
    if (countingDownRef.current || engineRef.current?.over) return;
    setPausedBoth(!pausedRef.current);
  }, [setPausedBoth]);

  const toggleMute = useCallback(() => {
    const sfx = sfxRef.current;
    if (!sfx) return;
    sfx.unlock();
    sfx.muted = !sfx.muted;
    setMuted(sfx.muted);
  }, []);

  // unlock audio on the very first gesture (iOS wants one on this page)
  useEffect(() => {
    const unlock = () => sfxRef.current?.unlock();
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  // keyboard: P / Esc pause, M mute
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        togglePause();
      } else if (e.key === "m" || e.key === "M") {
        toggleMute();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePause, toggleMute]);

  // leaving the tab pauses - the clock doesn't run while away
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && engineRef.current?.running) setPausedBoth(true);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [setPausedBoth]);

  // the question in the player's language first, the other one under it
  const primaryMeaning = question?.meaning ?? "";
  const otherMeaning = question
    ? locale === "mm"
      ? question.meaningEn
      : question.meaningMm
    : "";

  return {
    fieldRef,
    canvasRef,
    countdownRef,
    questionRef,
    scoreRef,
    livesRef,
    comboRef,
    comboValueRef,
    levelValueRef,
    timeRef,
    timeValueRef,
    timeBarRef,
    initialClock: formatClock(settings.duration),
    primaryMeaning,
    otherMeaning: otherMeaning !== primaryMeaning ? otherMeaning : "",
    otherIsMm: locale !== "mm",
    paused,
    countdown,
    muted,
    onPointerDown,
    onPointerMove,
    onPointerLeave,
    togglePause,
    toggleMute,
  };
};

export default useContainer;
