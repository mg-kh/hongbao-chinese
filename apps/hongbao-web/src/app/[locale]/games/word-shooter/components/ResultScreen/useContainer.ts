"use client";

import type { TShooterResult } from "@/app/[locale]/games/word-shooter/components/WordShooterPage/useContainer";
import { drawScoreCard } from "@/app/[locale]/games/word-defense/engine/scoreCard";
import { showErrorNoti } from "@/utils/notifications-helper";
import gsap from "gsap";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";

/** Score needed for each title, lowest first. */
const RANKS = [
  { min: 0, key: "rank_rookie" },
  { min: 80, key: "rank_spotter" },
  { min: 180, key: "rank_marksman" },
  { min: 300, key: "rank_sharpshooter" },
  { min: 450, key: "rank_legend" },
] as const;

/** The sky-blue of the Word Shooter screens, for the score card. */
const CARD_BACKGROUND: [string, string, string] = [
  "#3d9be0",
  "#1c5d94",
  "#0d2b4d",
];

interface Args {
  result: TShooterResult;
  deckName: string;
  duration: number;
}

/**
 * Result numbers, the count-up and card entrance animations, and a score card
 * image drawn on the fly for download. Nothing is saved anywhere.
 */
const useContainer = ({ result, deckName, duration }: Args) => {
  const t = useTranslations("Games.WordShooter");
  const locale = useLocale();
  const [saving, setSaving] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const { stats } = result;

  // share of shots fired that hit the right bird
  const accuracy = stats.shots
    ? Math.round((stats.correct / stats.shots) * 100)
    : 0;
  const rank = [...RANKS].reverse().find((r) => stats.score >= r.min)!;

  const statItems = useMemo(
    () => [
      {
        key: "correct",
        label: t("stat_correct"),
        value: stats.correct,
        suffix: "",
      },
      {
        key: "accuracy",
        label: t("stat_accuracy"),
        value: accuracy,
        suffix: "%",
      },
      {
        key: "combo",
        label: t("stat_best_combo"),
        value: stats.maxCombo,
        suffix: "×",
      },
      { key: "level", label: t("stat_level"), value: stats.level, suffix: "" },
    ],
    [t, stats, accuracy],
  );

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const counter = { value: 0 };
      const timeline = gsap.timeline();
      timeline
        .from("[data-anim=card]", {
          y: 30,
          autoAlpha: 0,
          scale: 0.96,
          duration: 0.5,
          ease: "back.out(1.6)",
        })
        .to(
          counter,
          {
            value: stats.score,
            duration: 1.1,
            ease: "power2.out",
            onUpdate: () => {
              if (scoreRef.current) {
                scoreRef.current.textContent = String(
                  Math.round(counter.value),
                );
              }
            },
          },
          "-=0.15",
        )
        .from(
          "[data-anim=rank]",
          { scale: 0, autoAlpha: 0, duration: 0.45, ease: "back.out(3)" },
          "-=0.3",
        )
        .from(
          "[data-anim=stat]",
          { y: 16, autoAlpha: 0, stagger: 0.07, duration: 0.35 },
          "-=0.25",
        )
        .from(
          "[data-anim=actions], [data-anim=review]",
          { y: 16, autoAlpha: 0, stagger: 0.1, duration: 0.35 },
          "-=0.1",
        );

      root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix ?? "";
        const value = { n: 0 };
        gsap.to(value, {
          n: target,
          duration: 0.9,
          delay: 0.9,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = `${Math.round(value.n)}${suffix}`;
          },
        });
      });
    }, root);
    return () => ctx.revert();
  }, [stats.score]);

  const rankLabel = t(rank.key);
  const heading = t(result.reason === "lives" ? "out_of_lives" : "times_up");
  const summary = t("time_seconds", { count: duration });

  const saveCard = useCallback(async () => {
    setSaving(true);
    try {
      const blob = await drawScoreCard({
        title: t("title"),
        subtitle: deckName ? `${deckName} · ${summary}` : summary,
        scoreLabel: t("final_score"),
        score: stats.score,
        rank: rankLabel,
        stats: statItems.map((s) => ({
          label: s.label,
          value: `${s.value}${s.suffix}`,
        })),
        footer: t("card_footer"),
        date: new Date().toLocaleDateString(
          locale === "mm" ? "my-MM" : "en-US",
          { year: "numeric", month: "long", day: "numeric" },
        ),
        background: CARD_BACKGROUND,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `hongbao-word-shooter-${stats.score}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      showErrorNoti(t("card_failed"));
    } finally {
      setSaving(false);
    }
  }, [deckName, locale, rankLabel, statItems, stats.score, summary, t]);

  return {
    rootRef,
    scoreRef,
    rank: rankLabel,
    heading,
    saving,
    saveCard,
    statItems,
    reviewWords: result.reviewWords,
  };
};

export default useContainer;
