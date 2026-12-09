"use client";

import ToneWord from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flashcards/components/ToneWord/ToneWord";
import BilingualMeaning from "@/app/[locale]/games/word-defense/components/BilingualMeaning/BilingualMeaning";
import useContainer from "@/app/[locale]/games/word-defense/components/ResultScreen/useContainer";
import type { TGameResult } from "@/app/[locale]/games/word-defense/components/WordDefensePage/useContainer";
import type { TGameSettings } from "@/app/[locale]/games/word-defense/engine/types";
import { Button, Text } from "@mantine/core";
import {
  ArrowCounterClockwiseIcon,
  DownloadSimpleIcon,
  ListIcon,
  ShareNetworkIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  result: TGameResult;
  deckName: string;
  settings: TGameSettings;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

const ResultScreen: React.FC<Props> = ({
  result,
  deckName,
  settings,
  onPlayAgain,
  onBackToMenu,
}) => {
  const t = useTranslations("Games.WordDefense");
  const {
    rootRef,
    scoreRef,
    rank,
    heading,
    summary,
    statItems,
    missedWords,
    busy,
    share,
    download,
  } = useContainer({ result, deckName, settings });

  return (
    <div
      ref={rootRef}
      className="mx-auto! flex! max-w-[720px]! flex-col! gap-5!"
    >
      <section
        data-anim="card"
        className="relative! overflow-hidden! rounded-[28px]! bg-gradient-to-br! from-hongbao-red-600! via-hongbao-red-800! to-[#3d0f0f]! px-5! py-8! text-center! text-white! shadow-[0_30px_60px_-30px_rgba(140,21,21,0.85)]! ring-2! ring-hongbao-gold-300/50! sm:px-10!"
      >
        <div
          aria-hidden
          className="pointer-events-none! absolute! left-1/2! top-24! h-64! w-64! -translate-x-1/2! rounded-full! bg-hongbao-gold-300/25! blur-3xl!"
        />
        <div className="relative!">
          <Text className="text-xs! font-bold! uppercase! tracking-[0.3em]! text-hongbao-gold-200!">
            {heading}
          </Text>
          <Text
            component="h1"
            fw={800}
            className="mt-1! text-2xl! text-white! sm:text-3xl!"
          >
            {t("title")}
          </Text>
          <Text className="text-sm! text-white/70!">
            {deckName} · {summary}
          </Text>

          <Text className="mt-6! text-[11px]! font-bold! uppercase! tracking-[0.2em]! text-white/70!">
            {t("final_score")}
          </Text>
          <span
            ref={scoreRef}
            className="block! bg-gradient-to-b! from-[#fff4d6]! to-hongbao-gold-300! bg-clip-text! text-6xl! font-extrabold! tabular-nums! text-transparent! sm:text-7xl!"
          >
            0
          </span>

          <span
            data-anim="rank"
            className="mt-3! inline-block! rounded-full! bg-hongbao-gold-300! px-5! py-1.5! text-sm! font-extrabold! text-hongbao-red-800! shadow-[0_8px_24px_-8px_rgba(255,208,77,0.9)]!"
          >
            {rank}
          </span>

          <div className="mt-7! grid! grid-cols-2! gap-2.5! sm:grid-cols-4!">
            {statItems.map((item) => (
              <div
                key={item.key}
                data-anim="stat"
                className="rounded-2xl! bg-black/25! px-2! py-3! ring-1! ring-hongbao-gold-300/30!"
              >
                <span
                  data-count={item.value}
                  data-suffix={item.suffix}
                  className="block! text-3xl! font-extrabold! tabular-nums! text-hongbao-gold-300!"
                >
                  0{item.suffix}
                </span>
                <span className="text-xs! font-semibold! text-white/75!">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div
        data-anim="actions"
        className="grid! grid-cols-2! gap-2.5! sm:grid-cols-4!"
      >
        <Button
          size="md"
          radius="xl"
          color="hongbao-red"
          onClick={onPlayAgain}
          leftSection={<ArrowCounterClockwiseIcon size={18} weight="bold" />}
          className="col-span-2! sm:col-span-1!"
        >
          {t("play_again")}
        </Button>
        <Button
          size="md"
          radius="xl"
          color="hongbao-gold"
          onClick={share}
          loading={busy === "share"}
          disabled={busy !== null}
          leftSection={<ShareNetworkIcon size={18} weight="bold" />}
          className="bg-hongbao-gold-300! text-hongbao-red-800! shadow-[0_10px_24px_-12px_rgba(255,208,77,0.9)]! hover:bg-[#ffdc70]! data-[disabled]:opacity-50! data-[disabled]:shadow-none!"
        >
          {t("share")}
        </Button>
        <Button
          size="md"
          radius="xl"
          variant="outline"
          color="hongbao-red"
          onClick={download}
          loading={busy === "download"}
          disabled={busy !== null}
          leftSection={<DownloadSimpleIcon size={18} weight="bold" />}
        >
          {t("download")}
        </Button>
        <Button
          size="md"
          radius="xl"
          variant="default"
          onClick={onBackToMenu}
          leftSection={<ListIcon size={18} weight="bold" />}
          className="col-span-2! sm:col-span-1!"
        >
          {t("change_level")}
        </Button>
      </div>

      {missedWords.length > 0 && (
        <section className="rounded-3xl! border! border-gray-200! bg-surface! p-4! sm:p-5!">
          <Text fw={700} className="text-base! text-gray-900!">
            {t("review_title")}
          </Text>
          <Text size="sm" c="gray.6" className="mb-3!">
            {t("review_subtitle")}
          </Text>
          <ul className="m-0! grid! list-none! gap-2! p-0! sm:grid-cols-2!">
            {missedWords.map((word) => (
              <li
                key={word.id}
                className="flex! flex-col! gap-0.5! rounded-2xl! bg-gray-50! px-3! py-2.5!"
              >
                <ToneWord
                  word={word.hanzi}
                  pinyin={word.pinyin}
                  colorHanzi
                  layout="inline"
                  hanziClassName="text-xl! font-bold! text-gray-900!"
                  pinyinClassName="text-sm! font-semibold!"
                />
                <BilingualMeaning en={word.meaningEn} mm={word.meaningMm} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default ResultScreen;
