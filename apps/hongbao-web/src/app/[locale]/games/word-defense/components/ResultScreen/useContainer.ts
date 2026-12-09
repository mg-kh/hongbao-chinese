"use client";

import type { TGameResult } from "@/app/[locale]/games/word-defense/components/WordDefensePage/useContainer";
import { accuracyOf } from "@/app/[locale]/games/word-defense/engine/GameEngine";
import { drawScoreCard } from "@/app/[locale]/games/word-defense/engine/scoreCard";
import type { TGameSettings } from "@/app/[locale]/games/word-defense/engine/types";
import { settingsSummary } from "@/app/[locale]/games/word-defense/settingLabels";
import { showErrorNoti } from "@/utils/notifications-helper";
import gsap from "gsap";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";

const RANKS = [
  { min: 10_000, key: "rank_legend" },
  { min: 6_000, key: "rank_champion" },
  { min: 3_000, key: "rank_guardian" },
  { min: 1_000, key: "rank_apprentice" },
  { min: 0, key: "rank_rookie" },
] as const;

interface Args {
  result: TGameResult;
  deckName: string;
  settings: TGameSettings;
}

/**
 * Results: count-up animations, and the download of a score card
 * image drawn on the fly. Nothing is saved anywhere.
 */
const useContainer = ({ result, deckName, settings }: Args) => {
  const t = useTranslations("Games.WordDefense");
  const locale = useLocale();
  const { stats, missedWords } = result;
  const accuracy = accuracyOf(stats);
  const summary = settingsSummary(t, settings);
  const heading = result.reason === "time" ? t("times_up") : t("game_over");
  const rank = t(RANKS.find((r) => stats.score >= r.min)!.key);

  const rootRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const [saving, setSaving] = useState(false);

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
        suffix: "",
      },
      {
        key: "missed",
        label: t("stat_missed"),
        value: stats.missed,
        suffix: "",
      },
    ],
    [accuracy, stats, t],
  );

  // entrance: card rises, stats stagger in, numbers count up
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.from("[data-anim='card']", {
        y: 40,
        autoAlpha: 0,
        scale: 0.96,
        duration: 0.6,
        ease: "power3.out",
      })
        .from(
          "[data-anim='rank']",
          { scale: 0, autoAlpha: 0, duration: 0.5, ease: "back.out(2.5)" },
          "-=0.2",
        )
        .from(
          "[data-anim='stat']",
          {
            y: 20,
            autoAlpha: 0,
            stagger: 0.08,
            duration: 0.4,
            ease: "power2.out",
          },
          "-=0.3",
        )
        .from(
          "[data-anim='actions']",
          { y: 16, autoAlpha: 0, duration: 0.4 },
          "-=0.2",
        );

      const counter = { value: 0 };
      tl.to(
        counter,
        {
          value: stats.score,
          duration: 1.2,
          ease: "power2.out",
          onUpdate: () => {
            if (scoreRef.current) {
              scoreRef.current.textContent = Math.round(
                counter.value,
              ).toLocaleString("en-US");
            }
          },
        },
        0.2,
      );

      root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix ?? "";
        const c = { value: 0 };
        tl.to(
          c,
          {
            value: target,
            duration: 0.9,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = `${Math.round(c.value)}${suffix}`;
            },
          },
          0.5,
        );
      });
    }, root);
    return () => ctx.revert();
  }, [stats.score]);

  const buildCard = useCallback(
    () =>
      drawScoreCard({
        title: t("title"),
        subtitle: `${deckName} · ${summary}`,
        scoreLabel: t("final_score"),
        score: stats.score,
        rank,
        stats: statItems.map((s) => ({
          label: s.label,
          value: `${s.value}${s.suffix}`,
        })),
        footer: t("card_footer"),
        date: new Date().toLocaleDateString(
          locale === "mm" ? "my-MM" : "en-US",
          {
            year: "numeric",
            month: "long",
            day: "numeric",
          },
        ),
      }),
    [deckName, locale, rank, statItems, stats.score, summary, t],
  );

  const fileName = `hongbao-word-defense-${stats.score}.png`;

  const download = useCallback(async () => {
    setSaving(true);
    try {
      const blob = await buildCard();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      showErrorNoti(t("card_failed"));
    } finally {
      setSaving(false);
    }
  }, [buildCard, fileName, t]);

  return {
    rootRef,
    scoreRef,
    stats,
    rank,
    heading,
    summary,
    statItems,
    missedWords,
    saving,
    download,
  };
};

export default useContainer;
