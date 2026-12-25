import type { TGameSettings } from "@/app/[locale]/games/word-defense/engine/types";
import type { useTranslations } from "next-intl";

type TTranslate = ReturnType<typeof useTranslations<"Games.WordDefense">>;

/** "Endless" or "2 min". */
export const timeLabel = (t: TTranslate, timeLimit: number | null) =>
  timeLimit === null
    ? t("time_endless")
    : t("time_minutes", { count: timeLimit / 60 });

/** One-line summary of the run's settings, e.g. "Fast · 2 min". */
export const settingsSummary = (t: TTranslate, settings: TGameSettings) =>
  `${t(`speed_${settings.speed}`)} · ${timeLabel(t, settings.timeLimit)}`;
