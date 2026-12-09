"use client";

import type { TLevelOption } from "@/app/[locale]/games/word-defense/components/WordDefensePage/useContainer";
import {
  DURATIONS,
  LIVES,
  POINTS_CORRECT,
} from "@/app/[locale]/games/word-shooter/engine/ShooterEngine";
import type { TShooterSettings } from "@/app/[locale]/games/word-shooter/engine/types";
import {
  Button,
  SegmentedControl,
  Select,
  Skeleton,
  Switch,
  Text,
} from "@mantine/core";
import {
  CrosshairIcon,
  HeartBreakIcon,
  LightningIcon,
  PlayIcon,
  TimerIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  levelOptions: TLevelOption[];
  selectedLevel: TLevelOption | null;
  onSelectLevel: (value: string | null) => void;
  settings: TShooterSettings;
  onChangeSettings: (settings: TShooterSettings) => void;
  loadingLevels: boolean;
  loadingWords: boolean;
  canStart: boolean;
  onStart: () => void;
}

const segmentClassNames = {
  root: "bg-black/25! ring-1! ring-white/10! w-full!",
  label:
    "text-white/75! font-semibold! text-xs! sm:text-sm! data-[active]:text-hongbao-red-800!",
  indicator:
    "bg-hongbao-gold-300! shadow-[0_4px_14px_-4px_rgba(255,208,77,0.8)]!",
  control: "border-0!",
};

const StartScreen: React.FC<Props> = ({
  levelOptions,
  selectedLevel,
  onSelectLevel,
  settings,
  onChangeSettings,
  loadingLevels,
  loadingWords,
  canStart,
  onStart,
}) => {
  const t = useTranslations("Games.WordShooter");

  const rules = [
    {
      icon: <CrosshairIcon size={20} weight="bold" />,
      text: t("rule_shoot", { points: POINTS_CORRECT }),
    },
    {
      icon: <HeartBreakIcon size={20} weight="fill" />,
      text: t("rule_wrong", { lives: LIVES }),
    },
    { icon: <LightningIcon size={20} weight="fill" />, text: t("rule_speed") },
  ];

  return (
    <div className="mx-auto! max-w-[880px]!">
      <section className="relative! overflow-hidden! rounded-[28px]! bg-gradient-to-br! from-[#0d2b4d]! via-[#1c5d94]! to-[#3d9be0]! px-5! py-8! text-white! shadow-[0_30px_60px_-30px_rgba(13,43,77,0.85)]! sm:px-10! sm:py-12!">
        <div
          aria-hidden
          className="pointer-events-none! absolute! -right-10! -top-10! h-48! w-48! rounded-full! bg-hongbao-gold-300/25! blur-2xl!"
        />
        <div
          aria-hidden
          className="pointer-events-none! absolute! -bottom-16! -left-10! h-56! w-56! rounded-full! bg-hongbao-red-500/30! blur-3xl!"
        />

        <div className="relative! grid! items-center! gap-8! md:grid-cols-[1fr_auto]!">
          <div className="min-w-0!">
            <span className="inline-flex! items-center! gap-2! rounded-full! bg-white/10! px-3! py-1! text-xs! font-bold! uppercase! tracking-[0.14em]! text-hongbao-gold-200! ring-1! ring-white/15!">
              {t("eyebrow")}
            </span>
            <Text
              component="h1"
              fw={800}
              className="mt-4! text-[2.1rem]! leading-[1.05]! tracking-tight! text-white! sm:text-5xl!"
            >
              {t("title")}
            </Text>
            <Text className="mt-3! max-w-[520px]! text-base! leading-relaxed! text-white/80!">
              {t("intro")}
            </Text>

            <ul className="mt-6! flex! list-none! flex-col! gap-2.5! p-0!">
              {rules.map((rule) => (
                <li
                  key={rule.text}
                  className="flex! items-center! gap-3! text-sm! text-white/90!"
                >
                  <span className="flex! h-8! w-8! shrink-0! items-center! justify-center! rounded-lg! bg-hongbao-gold-300/15! text-hongbao-gold-300!">
                    {rule.icon}
                  </span>
                  {rule.text}
                </li>
              ))}
            </ul>
          </div>

          {/* the bird mascot, flying with its word sign */}
          <div
            aria-hidden
            className="hb-wd-float relative! mx-auto! hidden! h-[200px]! w-[180px]! md:block!"
          >
            <div className="absolute! left-1/2! top-6! h-[86px]! w-[100px]! -translate-x-1/2! rounded-[50%]! bg-gradient-to-br! from-[#ffa077]! to-[#ff7b54]!">
              <span className="absolute! -left-3! top-1! h-[54px]! w-[34px]! -rotate-[35deg]! rounded-[50%]! bg-[#ffc4a8]! ring-2! ring-[#e2553a]!" />
              <span className="absolute! bottom-2! right-4! h-[38px]! w-[56px]! rounded-[50%]! bg-[#ffe1c8]!" />
              <span className="absolute! right-[22px]! top-[22px]! h-4! w-4! rounded-full! bg-white!">
                <span className="absolute! right-0.5! top-1! h-2.5! w-2.5! rounded-full! bg-[#2a1410]!" />
              </span>
              <span className="absolute! -right-4! top-[30px]! h-0! w-0! border-y-[8px]! border-l-[20px]! border-y-transparent! border-l-[#ffb703]!" />
            </div>
            <span className="absolute! left-[62px]! top-[108px]! h-6! w-px! rotate-[18deg]! bg-[#5a2814]!" />
            <span className="absolute! right-[62px]! top-[108px]! h-6! w-px! -rotate-[18deg]! bg-[#5a2814]!" />
            <div className="absolute! left-1/2! top-[130px]! flex! h-[60px]! w-[128px]! -translate-x-1/2! flex-col! items-center! justify-center! rounded-xl! border-2! border-hongbao-gold-300! bg-gradient-to-b! from-hongbao-red-500! to-hongbao-red-700! shadow-[0_0_30px_rgba(255,208,77,0.45)]!">
              <span lang="zh" className="text-2xl! font-bold! leading-none! text-[#fff4d6]!">
                小鸟
              </span>
              <span className="mt-1! text-xs! font-semibold! text-hongbao-gold-300!">
                xiǎo niǎo
              </span>
            </div>
          </div>
        </div>

        <div className="relative! mt-8! flex! flex-col! gap-5! rounded-2xl! bg-black/20! p-4! ring-1! ring-white/10!">
          <div className="grid! gap-4! md:grid-cols-2!">
            <div className="min-w-0!">
              <Text className="mb-1.5! flex! items-center! gap-1.5! text-sm! font-semibold! text-white!">
                <TimerIcon
                  size={16}
                  weight="fill"
                  className="text-hongbao-gold-300!"
                />
                {t("time_label")}
              </Text>
              <SegmentedControl
                fullWidth
                radius="xl"
                value={String(settings.duration)}
                onChange={(value) =>
                  onChangeSettings({ ...settings, duration: Number(value) })
                }
                data={DURATIONS.map((seconds) => ({
                  value: String(seconds),
                  label: t("time_seconds", { count: seconds }),
                }))}
                classNames={segmentClassNames}
              />
            </div>
            <div className="flex! min-w-0! items-end!">
              <Switch
                size="md"
                color="hongbao-gold"
                checked={settings.showPinyin}
                onChange={(e) =>
                  onChangeSettings({
                    ...settings,
                    showPinyin: e.currentTarget.checked,
                  })
                }
                label={t("show_pinyin")}
                description={t("show_pinyin_hint")}
                classNames={{
                  label: "text-white! font-semibold!",
                  description: "text-white/60!",
                }}
              />
            </div>
          </div>

          <div className="flex! flex-col! gap-3! sm:flex-row! sm:items-end!">
            <div className="min-w-0! flex-1!">
              {loadingLevels ? (
                <Skeleton height={60} radius="md" className="opacity-30!" />
              ) : (
                <Select
                  label={t("level_label")}
                  description={
                    levelOptions.length ? t("level_hint") : t("level_none")
                  }
                  placeholder={t("level_placeholder")}
                  data={levelOptions.map((l) => ({
                    value: l.value,
                    label: `${l.label} · ${t("word_count", { count: l.count })}`,
                  }))}
                  value={selectedLevel?.value ?? null}
                  onChange={onSelectLevel}
                  disabled={!levelOptions.length}
                  allowDeselect={false}
                  checkIconPosition="right"
                  comboboxProps={{ withinPortal: true }}
                  classNames={{
                    label: "text-white! font-semibold! mb-1!",
                    description: "text-white/60! mb-2!",
                  }}
                />
              )}
            </div>
            <Button
              size="lg"
              radius="xl"
              color="hongbao-gold"
              onClick={onStart}
              disabled={!canStart}
              loading={loadingWords}
              leftSection={<PlayIcon size={20} weight="fill" />}
              className="bg-hongbao-gold-300! text-hongbao-red-800! shadow-[0_10px_30px_-10px_rgba(255,208,77,0.9)]! transition-transform! duration-200! hover:-translate-y-0.5! hover:bg-[#ffdc70]! active:scale-95! data-[disabled]:opacity-50! data-[disabled]:shadow-none!"
              styles={{ label: { fontWeight: 800 } }}
            >
              {t("start")}
            </Button>
          </div>
        </div>
      </section>

      <Text size="sm" c="gray.6" ta="center" className="mt-4!">
        {t("controls_hint")}
      </Text>
    </div>
  );
};

export default StartScreen;
