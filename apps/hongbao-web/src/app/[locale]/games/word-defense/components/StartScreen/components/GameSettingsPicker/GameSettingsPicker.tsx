"use client";

import {
  SPEED_PRESETS,
  TIME_LIMITS,
} from "@/app/[locale]/games/word-defense/engine/GameEngine";
import type {
  TGameSettings,
  TSpeedId,
} from "@/app/[locale]/games/word-defense/engine/types";
import { timeLabel } from "@/app/[locale]/games/word-defense/settingLabels";
import { SegmentedControl, Text } from "@mantine/core";
import { GaugeIcon, TimerIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  settings: TGameSettings;
  onChange: (settings: TGameSettings) => void;
}

const ENDLESS = "endless";

const segmentClassNames = {
  root: "bg-black/25! ring-1! ring-white/10! w-full!",
  label:
    "text-white/75! font-semibold! text-xs! sm:text-sm! data-[active]:text-hongbao-red-800!",
  indicator:
    "bg-hongbao-gold-300! shadow-[0_4px_14px_-4px_rgba(255,208,77,0.8)]!",
  control: "border-0!",
};

/** Speed and time-limit choices, picked before the game starts. */
const GameSettingsPicker: React.FC<Props> = ({ settings, onChange }) => {
  const t = useTranslations("Games.WordDefense");
  const points = SPEED_PRESETS[settings.speed].points;

  return (
    <div className="grid! gap-4! md:grid-cols-2!">
      <div className="min-w-0!">
        <div className="mb-1.5! flex! items-center! justify-between! gap-2!">
          <Text className="flex! shrink-0! items-center! gap-1.5! whitespace-nowrap! text-sm! font-semibold! text-white!">
            <GaugeIcon
              size={16}
              weight="fill"
              className="text-hongbao-gold-300!"
            />
            {t("speed_label")}
          </Text>
          <Text className="text-xs! font-semibold! text-hongbao-gold-200!">
            {t("speed_points", { multiplier: points })}
          </Text>
        </div>
        <SegmentedControl
          fullWidth
          radius="xl"
          value={settings.speed}
          onChange={(value) =>
            onChange({ ...settings, speed: value as TSpeedId })
          }
          data={(Object.keys(SPEED_PRESETS) as TSpeedId[]).map((id) => ({
            value: id,
            label: t(`speed_${id}`),
          }))}
          classNames={segmentClassNames}
        />
      </div>

      <div className="min-w-0!">
        <div className="mb-1.5! flex! items-center! justify-between! gap-2!">
          <Text className="flex! shrink-0! items-center! gap-1.5! whitespace-nowrap! text-sm! font-semibold! text-white!">
            <TimerIcon
              size={16}
              weight="fill"
              className="text-hongbao-gold-300!"
            />
            {t("time_label")}
          </Text>
          <Text className="text-right! text-xs! font-semibold! text-white/60! max-sm:hidden!">
            {settings.timeLimit === null
              ? t("time_hint_endless")
              : t("time_hint_timed")}
          </Text>
        </div>
        <SegmentedControl
          fullWidth
          radius="xl"
          value={
            settings.timeLimit === null ? ENDLESS : String(settings.timeLimit)
          }
          onChange={(value) =>
            onChange({
              ...settings,
              timeLimit: value === ENDLESS ? null : Number(value),
            })
          }
          data={TIME_LIMITS.map((limit) => ({
            value: limit === null ? ENDLESS : String(limit),
            label:
              limit === null ? (
                <span aria-label={t("time_endless")} title={t("time_endless")}>
                  ∞
                </span>
              ) : (
                timeLabel(t, limit)
              ),
          }))}
          classNames={segmentClassNames}
        />
      </div>
    </div>
  );
};

export default GameSettingsPicker;
