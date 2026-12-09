"use client";

import type { TGameResult } from "@/app/[locale]/games/word-defense/components/WordDefensePage/useContainer";
import { CanvasRenderer } from "@/app/[locale]/games/word-defense/engine/CanvasRenderer";
import {
  CHOICE_COUNT,
  GameEngine,
} from "@/app/[locale]/games/word-defense/engine/GameEngine";
import { Sfx } from "@/app/[locale]/games/word-defense/engine/sfx";
import type {
  TEngineEvent,
  TGameSettings,
  TRound,
  TStats,
  TVocab,
} from "@/app/[locale]/games/word-defense/engine/types";
import gsap from "gsap";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

export type TFeedback = { word: TVocab; result: "correct" | "missed" };

/** Longest frame step - after a tab switch or jank, never teleport the word. */
const MAX_DT = 1 / 20;
/** Lets the final crash play before the results screen takes over. */
const GAME_OVER_DELAY = 1400;

/** After a wrong answer, every choice is locked for this long (seconds). */
export const WRONG_COOLDOWN = 2;

/** The clock turns red and ticks for the last few seconds. */
const HURRY_SECONDS = 10;

/** 75 -> "1:15". */
const formatClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

interface Args {
  vocab: TVocab[];
  settings: TGameSettings;
  onGameOver: (result: TGameResult) => void;
}

/**
 * Wires the engine, the canvas renderer, sound and the DOM together. The
 * requestAnimationFrame loop never touches React state: per-frame work goes to
 * the canvas, and stats go straight into HUD elements through refs. React only
 * re-renders when a new word drops, an answer is picked, or the game pauses.
 */
const useContainer = ({ vocab, settings, onGameOver }: Args) => {
  const fieldRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countdownRef = useRef<HTMLDivElement>(null);
  const choiceRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // HUD elements - the loop writes stats straight into them
  const scoreRef = useRef<HTMLSpanElement>(null);
  const comboRef = useRef<HTMLDivElement>(null);
  const comboValueRef = useRef<HTMLSpanElement>(null);
  const livesRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLDivElement>(null);
  const timeValueRef = useRef<HTMLSpanElement>(null);
  // wrong-answer lock: the loop writes the countdown and bar through these
  const cooldownValueRef = useRef<HTMLSpanElement>(null);
  const cooldownBarRef = useRef<HTMLDivElement>(null);
  // seconds left of the lock; a ref so a fast second click is blocked before
  // React has re-rendered the disabled buttons
  const cooldownLeftRef = useRef(0);

  const engineRef = useRef<GameEngine | null>(null);
  const sfxRef = useRef<Sfx | null>(null);
  const pausedRef = useRef(false);
  // read once: a deck refetch mid-game must not restart the run
  const vocabRef = useRef(vocab);
  const settingsRef = useRef(settings);
  const onGameOverRef = useRef(onGameOver);
  useEffect(() => {
    onGameOverRef.current = onGameOver;
  }, [onGameOver]);

  const [round, setRound] = useState<TRound | null>(null);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [revealed, setRevealed] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<TFeedback | null>(null);
  const [paused, setPaused] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(3);
  const [muted, setMuted] = useState(false);
  const [coolingDown, setCoolingDown] = useState(false);

  // ---------------------------------------------------------- HUD writers

  const scoreTween = useRef({ value: 0 });
  const writeStats = useCallback((stats: TStats) => {
    const scoreEl = scoreRef.current;
    if (scoreEl) {
      gsap.to(scoreTween.current, {
        value: stats.score,
        duration: 0.45,
        ease: "power2.out",
        overwrite: true,
        onUpdate: () => {
          scoreEl.textContent = Math.round(
            scoreTween.current.value,
          ).toLocaleString("en-US");
        },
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

    const hearts = livesRef.current?.children;
    if (hearts) {
      Array.from(hearts).forEach((heart, i) => {
        const alive = i < stats.lives;
        const wasAlive = heart.getAttribute("data-alive") === "true";
        heart.setAttribute("data-alive", String(alive));
        if (wasAlive && !alive) {
          gsap.fromTo(
            heart,
            { scale: 1.6, rotate: -20 },
            { scale: 1, rotate: 0, duration: 0.5, ease: "elastic.out(1,0.4)" },
          );
        }
      });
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
    if (hurry && secondsLeft > 0) {
      gsap.fromTo(
        el,
        { scale: 1.25 },
        { scale: 1, duration: 0.4, ease: "back.out(3)" },
      );
      sfxRef.current?.play("tick");
    }
  }, []);

  /** "1.95s" and the shrinking bar, straight into the DOM every frame. */
  const writeCooldown = useCallback((secondsLeft: number) => {
    if (cooldownValueRef.current) {
      cooldownValueRef.current.textContent = `${secondsLeft.toFixed(2)}s`;
    }
    if (cooldownBarRef.current) {
      cooldownBarRef.current.style.transform = `scaleX(${
        secondsLeft / WRONG_COOLDOWN
      })`;
    }
  }, []);

  // ---------------------------------------------------------- game setup

  useEffect(() => {
    const canvas = canvasRef.current;
    const field = fieldRef.current;
    if (!canvas || !field) return;

    const engine = new GameEngine();
    const renderer = new CanvasRenderer(canvas);
    const sfx = new Sfx();
    engineRef.current = engine;
    sfxRef.current = sfx;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      renderer.resize(width, height);
    });
    observer.observe(field);
    const rect = field.getBoundingClientRect();
    renderer.resize(rect.width, rect.height);

    let gameOverTimer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = engine.subscribe((event: TEngineEvent) => {
      renderer.onEvent(event);
      switch (event.type) {
        case "round":
          setRound(event.round);
          setWrongPicks([]);
          setRevealed(null);
          break;
        case "hit":
          sfx.play("hit", event.combo);
          setRevealed(engine.round?.correctIndex ?? null);
          setFeedback({ word: event.word, result: "correct" });
          break;
        case "wrong": {
          sfx.play("wrong");
          setWrongPicks((picks) => [...picks, event.choiceIndex]);
          cooldownLeftRef.current = WRONG_COOLDOWN;
          writeCooldown(WRONG_COOLDOWN);
          setCoolingDown(true);
          const button = choiceRefs.current[event.choiceIndex];
          if (button) {
            gsap.fromTo(
              button,
              { x: -10 },
              { x: 0, duration: 0.5, ease: "elastic.out(1.2,0.25)" },
            );
          }
          break;
        }
        case "miss":
          sfx.play("miss");
          // show which meaning it was, so the miss still teaches something
          setRevealed(engine.round?.correctIndex ?? null);
          setFeedback({ word: event.word, result: "missed" });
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
                missedWords: event.missedWords,
                reason: event.reason,
              }),
            GAME_OVER_DELAY,
          );
          break;
      }
    });

    // the loop: simulation and drawing only, no React state
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, MAX_DT);
      last = now;
      if (!pausedRef.current) {
        engine.update(dt);
        renderer.render(engine.falling, dt);
        if (cooldownLeftRef.current > 0) {
          cooldownLeftRef.current = Math.max(0, cooldownLeftRef.current - dt);
          writeCooldown(cooldownLeftRef.current);
          if (cooldownLeftRef.current === 0) setCoolingDown(false);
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
      sfx.dispose();
      engineRef.current = null;
      sfxRef.current = null;
    };
  }, [writeStats, writeTime, writeCooldown]);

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
        setCountdown(null);
        engineRef.current?.start(vocabRef.current, settingsRef.current);
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [countdown]);

  // the lock overlay mounts a render after the wrong answer: fill it at once
  useLayoutEffect(() => {
    if (coolingDown) writeCooldown(cooldownLeftRef.current);
  }, [coolingDown, writeCooldown]);

  // new choices slide in, staggered
  useLayoutEffect(() => {
    if (!round) return;
    const buttons = choiceRefs.current.filter(Boolean);
    gsap.fromTo(
      buttons,
      { y: 14, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.32,
        stagger: 0.045,
        ease: "power3.out",
        overwrite: true,
      },
    );
  }, [round]);

  // ---------------------------------------------------------- controls

  const answer = useCallback(
    (index: number) => {
      sfxRef.current?.unlock();
      if (pausedRef.current || revealed !== null) return;
      if (cooldownLeftRef.current > 0) return;
      if (wrongPicks.includes(index)) return;
      engineRef.current?.answer(index);
    },
    [revealed, wrongPicks],
  );

  const setPausedBoth = useCallback((next: boolean) => {
    pausedRef.current = next;
    setPaused(next);
    const engine = engineRef.current;
    if (!engine) return;
    if (next) engine.pause();
    else engine.resume();
  }, []);

  const togglePause = useCallback(() => {
    if (countdown !== null || engineRef.current?.over) return;
    setPausedBoth(!pausedRef.current);
  }, [countdown, setPausedBoth]);

  const toggleMute = useCallback(() => {
    const sfx = sfxRef.current;
    if (!sfx) return;
    sfx.unlock();
    sfx.muted = !sfx.muted;
    setMuted(sfx.muted);
  }, []);

  // unlock audio on the very first gesture (the start button already counts
  // for most browsers, but iOS wants one inside this page's lifetime)
  useEffect(() => {
    const unlock = () => sfxRef.current?.unlock();
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  // keyboard: 1-5 answer, P / Esc pause, M mute
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= CHOICE_COUNT) {
        e.preventDefault();
        answer(n - 1);
      } else if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        togglePause();
      } else if (e.key === "m" || e.key === "M") {
        toggleMute();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer, togglePause, toggleMute]);

  // leaving the tab pauses - no lives lost while away
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && engineRef.current?.running) setPausedBoth(true);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [setPausedBoth]);

  const setChoiceRef = useCallback(
    (index: number) => (el: HTMLButtonElement | null) => {
      choiceRefs.current[index] = el;
    },
    [],
  );

  return {
    fieldRef,
    canvasRef,
    countdownRef,
    scoreRef,
    comboRef,
    comboValueRef,
    livesRef,
    timeRef,
    timeValueRef,
    cooldownValueRef,
    cooldownBarRef,
    coolingDown,
    timed: settings.timeLimit !== null,
    initialClock: formatClock(settings.timeLimit ?? 0),
    round,
    wrongPicks,
    revealed,
    feedback,
    paused,
    countdown,
    muted,
    answer,
    togglePause,
    toggleMute,
    setChoiceRef,
  };
};

export default useContainer;
