"use client";

import GameSettingsPicker from "@/app/[locale]/games/word-defense/components/StartScreen/components/GameSettingsPicker/GameSettingsPicker";
import type { TLevelOption } from "@/app/[locale]/games/word-defense/components/WordDefensePage/useContainer";
import type { TGameSettings } from "@/app/[locale]/games/word-defense/engine/types";
import { MAX_LIVES } from "@/app/[locale]/games/word-defense/engine/GameEngine";
import { Button, Select, Skeleton, Text } from "@mantine/core";
import {
  CursorClickIcon,
  HeartIcon,
  LightningIcon,
  PlayIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  levelOptions: TLevelOption[];
  selectedLevel: TLevelOption | null;
  onSelectLevel: (value: string | null) => void;
  settings: TGameSettings;
  onChangeSettings: (settings: TGameSettings) => void;
  loadingLevels: boolean;
  loadingWords: boolean;
  canStart: boolean;
  onStart: () => void;
}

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
  const t = useTranslations("Games.WordDefense");

  const rules = [
    {
      icon: <CursorClickIcon size={20} weight="fill" />,
      text: t("rule_answer"),
    },
    {
      icon: <HeartIcon size={20} weight="fill" />,
      text: t("rule_lives", { lives: MAX_LIVES }),
    },
    { icon: <LightningIcon size={20} weight="fill" />, text: t("rule_combo") },
  ];

  return (
    <div className="mx-auto! max-w-[880px]!">
      <section className="relative! overflow-hidden! rounded-[28px]! bg-gradient-to-br! from-[#3d0f0f]! via-[#661a1a]! to-[#b71c1c]! px-5! py-8! text-white! shadow-[0_30px_60px_-30px_rgba(140,21,21,0.8)]! sm:px-10! sm:py-12!">
        {/* decorative coins */}
        <div
          aria-hidden
          className="pointer-events-none! absolute! -right-10! -top-10! h-48! w-48! rounded-full! bg-hongbao-gold-300/15! blur-2xl!"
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

          {/* the envelope mascot */}
          <div
            aria-hidden
            className="hb-wd-float mx-auto! hidden! h-[190px]! w-[160px]! flex-col! items-center! justify-center! rounded-[18px]! border-2! border-hongbao-gold-300! bg-gradient-to-b! from-hongbao-red-500! to-hongbao-red-700! shadow-[0_0_40px_rgba(255,208,77,0.45)]! md:flex!"
          >
            <span className="flex! h-11! w-11! items-center! justify-center! rounded-full! bg-hongbao-gold-300! text-xl! font-extrabold! text-hongbao-red-700!">
              福
            </span>
            <span
              lang="zh"
              className="mt-4! text-5xl! font-bold! text-[#fff4d6]!"
            >
              学习
            </span>
          </div>
        </div>

        <div className="relative! mt-8! flex! flex-col! gap-5! rounded-2xl! bg-black/20! p-4! ring-1! ring-white/10!">
          <GameSettingsPicker settings={settings} onChange={onChangeSettings} />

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
        {t("keyboard_hint")}
      </Text>
    </div>
  );
};

export default StartScreen;
