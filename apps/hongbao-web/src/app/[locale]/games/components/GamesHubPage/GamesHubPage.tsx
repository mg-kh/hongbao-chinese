"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import MobileBottomNav from "@/components/Navbar/MobileBottomNav/MobileBottomNav";
import { publicBottomNavItems } from "@/components/Navbar/MobileBottomNav/publicNavItems";
import { Link } from "@/i18n/navigation";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Container, Text } from "@mantine/core";
import {
  ArrowRightIcon,
  GameControllerIcon,
  HourglassIcon,
} from "@phosphor-icons/react";
import { trackEvent } from "@/lib/analytics";
import { useTranslations } from "next-intl";
import React from "react";

const GamesHubPage: React.FC = () => {
  const t = useTranslations("Games.Hub");
  const tCrumb = useTranslations("Games.Breadcrumb");

  return (
    <ClientLayout size={"100%"} p={0} hideFooterOnMobile>
      <header className="hb-article-hero relative! overflow-hidden!">
        <div className="hb-grain pointer-events-none! absolute! inset-0!" />
        <Container size={"lg"} px={{ base: 16, sm: 24 }} className="relative!">
          <div className="pt-6! pb-10! sm:pt-8! md:pb-14!">
            <div className="mb-8! sm:mb-12!">
              <CustomBreadCrumb
                links={[
                  { label: tCrumb("home"), href: "/", isActive: true },
                  { label: tCrumb("games"), href: "", isActive: false },
                ]}
              />
            </div>
            <span className="inline-flex! items-center! gap-2! rounded-full! bg-hongbao-red-50! px-3! py-1! text-xs! font-bold! uppercase! tracking-[0.14em]! text-hongbao-red-600! dark:text-night-red!">
              <GameControllerIcon size={14} weight="fill" />
              {t("eyebrow")}
            </span>
            <Text
              component="h1"
              fw={700}
              className="mt-4! text-[2.25rem]! leading-[1.08]! tracking-[-0.015em]! text-balance! text-[#2a1416]! sm:text-5xl! md:text-[3.75rem]! dark:text-[#ece4da]!"
            >
              {t("title")}
            </Text>
            <Text className="mt-5! max-w-[560px]! text-base! leading-relaxed! text-pretty! text-gray-600! sm:text-lg!">
              {t("subtitle")}
            </Text>
          </div>
        </Container>
      </header>

      <Container
        size={"lg"}
        px={{ base: 16, sm: 24 }}
        className="py-8! md:py-12!"
      >
        <div className="grid! gap-5! md:grid-cols-2!">
          {/* Word Defense */}
          <Link
            href="/games/word-defense"
            onClick={() =>
              trackEvent("game_card_click", { game: "word_defense" })
            }
            className="group! relative! flex! min-h-[300px]! flex-col! justify-between! overflow-hidden! rounded-[28px]! bg-gradient-to-br! from-[#3d0f0f]! via-[#661a1a]! to-[#b71c1c]! p-6! text-white! no-underline! shadow-[0_24px_50px_-28px_rgba(140,21,21,0.9)]! ring-1! ring-hongbao-gold-300/30! transition-transform! duration-300! ease-out! hover:-translate-y-1! sm:p-8!"
          >
            <div
              aria-hidden
              className="pointer-events-none! absolute! -right-6! -top-6! flex! h-[170px]! w-[140px]! rotate-12! flex-col! items-center! justify-center! rounded-[16px]! border-2! border-hongbao-gold-300! bg-gradient-to-b! from-hongbao-red-500! to-hongbao-red-700! shadow-[0_0_40px_rgba(255,208,77,0.4)]! transition-transform! duration-500! ease-out! group-hover:rotate-6! group-hover:translate-y-3!"
            >
              <span className="flex! h-9! w-9! items-center! justify-center! rounded-full! bg-hongbao-gold-300! text-lg! font-extrabold! text-hongbao-red-700!">
                福
              </span>
              <span
                lang="zh"
                className="mt-3! text-4xl! font-bold! text-[#fff4d6]!"
              >
                汉字
              </span>
            </div>

            <div className="relative! max-w-[70%]!">
              <span className="rounded-full! bg-hongbao-gold-300! px-2.5! py-0.5! text-[11px]! font-extrabold! uppercase! tracking-wider! text-hongbao-red-800!">
                {t("badge_new")}
              </span>
              <Text
                component="h2"
                fw={800}
                className="mt-4! text-3xl! text-white!"
              >
                {t("word_defense_title")}
              </Text>
              <Text className="mt-2! text-sm! leading-relaxed! text-white/80!">
                {t("word_defense_body")}
              </Text>
            </div>

            <div className="relative! mt-6! flex! items-center! justify-between!">
              <span className="text-xs! font-semibold! text-white/60!">
                {t("word_defense_meta")}
              </span>
              <span className="inline-flex! items-center! gap-2! rounded-full! bg-hongbao-gold-300! px-4! py-2! text-sm! font-extrabold! text-hongbao-red-800! transition-transform! duration-200! group-hover:translate-x-1!">
                {t("play")}
                <ArrowRightIcon size={16} weight="bold" />
              </span>
            </div>
          </Link>

          {/* Word Mole */}
          <Link
            href="/games/word-mole"
            onClick={() => trackEvent("game_card_click", { game: "word_mole" })}
            className="group! relative! flex! min-h-[300px]! flex-col! justify-between! overflow-hidden! rounded-[28px]! bg-gradient-to-br! from-[#14361a]! via-[#245c25]! to-[#3f8f34]! p-6! text-white! no-underline! shadow-[0_24px_50px_-28px_rgba(20,70,25,0.9)]! ring-1! ring-hongbao-gold-300/30! transition-transform! duration-300! ease-out! hover:-translate-y-1! sm:p-8!"
          >
            {/* a mole peeking out of its hole, holding a word */}
            <div
              aria-hidden
              className="pointer-events-none! absolute! -right-2! bottom-16! h-[170px]! w-[150px]! transition-transform! duration-500! ease-out! group-hover:-translate-y-3!"
            >
              <span
                lang="zh"
                className="absolute! left-1/2! top-0! flex! h-[50px]! w-[104px]! -translate-x-1/2! rotate-[-6deg]! items-center! justify-center! rounded-xl! border-2! border-hongbao-gold-300! bg-gradient-to-b! from-hongbao-red-500! to-hongbao-red-700! text-2xl! font-bold! text-[#fff4d6]! shadow-[0_0_30px_rgba(255,208,77,0.4)]!"
              >
                朋友
              </span>
              <span className="absolute! bottom-[18px]! left-1/2! h-[96px]! w-[90px]! -translate-x-1/2! rounded-t-[45px]! bg-gradient-to-b! from-[#b9824f]! to-[#87592f]!">
                <span className="absolute! left-[25px]! top-[30px]! h-2.5! w-2.5! rounded-full! bg-[#2a1410]!" />
                <span className="absolute! right-[25px]! top-[30px]! h-2.5! w-2.5! rounded-full! bg-[#2a1410]!" />
                <span className="absolute! left-1/2! top-[44px]! h-2.5! w-4! -translate-x-1/2! rounded-full! bg-[#ff8fa3]!" />
                <span className="absolute! bottom-0! left-1/2! h-[40px]! w-[54px]! -translate-x-1/2! rounded-t-full! bg-[#fbe6c6]!" />
              </span>
              <span className="absolute! bottom-0! left-1/2! h-[38px]! w-[148px]! -translate-x-1/2! rounded-[50%]! bg-gradient-to-b! from-[#c48a5a]! to-[#8a5532]!" />
              <span className="absolute! bottom-[10px]! left-1/2! h-[18px]! w-[110px]! -translate-x-1/2! rounded-[50%]! bg-[#1d0e07]!" />
            </div>

            <div className="relative! max-w-[62%]!">
              <span className="rounded-full! bg-hongbao-gold-300! px-2.5! py-0.5! text-[11px]! font-extrabold! uppercase! tracking-wider! text-hongbao-red-800!">
                {t("badge_new")}
              </span>
              <Text
                component="h2"
                fw={800}
                className="mt-4! text-3xl! text-white!"
              >
                {t("word_mole_title")}
              </Text>
              <Text className="mt-2! text-sm! leading-relaxed! text-white/80!">
                {t("word_mole_body")}
              </Text>
            </div>

            <div className="relative! mt-6! flex! items-center! justify-between!">
              <span className="text-xs! font-semibold! text-white/60!">
                {t("word_mole_meta")}
              </span>
              <span className="inline-flex! items-center! gap-2! rounded-full! bg-hongbao-gold-300! px-4! py-2! text-sm! font-extrabold! text-hongbao-red-800! transition-transform! duration-200! group-hover:translate-x-1!">
                {t("play")}
                <ArrowRightIcon size={16} weight="bold" />
              </span>
            </div>
          </Link>

          {/* Word Shooter */}
          <Link
            href="/games/word-shooter"
            onClick={() =>
              trackEvent("game_card_click", { game: "word_shooter" })
            }
            className="group! relative! flex! min-h-[300px]! flex-col! justify-between! overflow-hidden! rounded-[28px]! bg-gradient-to-br! from-[#0d2b4d]! via-[#1c5d94]! to-[#3d9be0]! p-6! text-white! no-underline! shadow-[0_24px_50px_-28px_rgba(13,43,77,0.9)]! ring-1! ring-hongbao-gold-300/30! transition-transform! duration-300! ease-out! hover:-translate-y-1! sm:p-8!"
          >
            {/* a bird flying with its word sign */}
            <div
              aria-hidden
              className="pointer-events-none! absolute! -right-1! top-8! h-[170px]! w-[150px]! transition-transform! duration-500! ease-out! group-hover:-translate-x-3! group-hover:-translate-y-2!"
            >
              <span className="absolute! left-1/2! top-0! h-[70px]! w-[82px]! -translate-x-1/2! rounded-[50%]! bg-gradient-to-br! from-[#8fd0ff]! to-[#5bb8ff]!">
                <span className="absolute! -left-2! top-0! h-[44px]! w-[28px]! -rotate-[35deg]! rounded-[50%]! bg-[#c7e8ff]! ring-2! ring-[#3a8fdc]! transition-transform! duration-300! group-hover:-rotate-[60deg]!" />
                <span className="absolute! bottom-1.5! right-3! h-[30px]! w-[46px]! rounded-[50%]! bg-[#e3f4ff]!" />
                <span className="absolute! right-[18px]! top-[18px]! h-3.5! w-3.5! rounded-full! bg-white!">
                  <span className="absolute! right-0.5! top-1! h-2! w-2! rounded-full! bg-[#2a1410]!" />
                </span>
                <span className="absolute! -right-3.5! top-[24px]! h-0! w-0! border-y-[7px]! border-l-[16px]! border-y-transparent! border-l-[#ffb703]!" />
              </span>
              <span className="absolute! left-[52px]! top-[70px]! h-5! w-px! rotate-[18deg]! bg-[#5a2814]!" />
              <span className="absolute! right-[52px]! top-[70px]! h-5! w-px! -rotate-[18deg]! bg-[#5a2814]!" />
              <span
                lang="zh"
                className="absolute! left-1/2! top-[88px]! flex! h-[50px]! w-[104px]! -translate-x-1/2! items-center! justify-center! rounded-xl! border-2! border-hongbao-gold-300! bg-gradient-to-b! from-hongbao-red-500! to-hongbao-red-700! text-2xl! font-bold! text-[#fff4d6]! shadow-[0_0_30px_rgba(255,208,77,0.4)]!"
              >
                飞鸟
              </span>
            </div>

            <div className="relative! max-w-[62%]!">
              <span className="rounded-full! bg-hongbao-gold-300! px-2.5! py-0.5! text-[11px]! font-extrabold! uppercase! tracking-wider! text-hongbao-red-800!">
                {t("badge_new")}
              </span>
              <Text
                component="h2"
                fw={800}
                className="mt-4! text-3xl! text-white!"
              >
                {t("word_shooter_title")}
              </Text>
              <Text className="mt-2! text-sm! leading-relaxed! text-white/80!">
                {t("word_shooter_body")}
              </Text>
            </div>

            <div className="relative! mt-6! flex! items-center! justify-between!">
              <span className="text-xs! font-semibold! text-white/60!">
                {t("word_shooter_meta")}
              </span>
              <span className="inline-flex! items-center! gap-2! rounded-full! bg-hongbao-gold-300! px-4! py-2! text-sm! font-extrabold! text-hongbao-red-800! transition-transform! duration-200! group-hover:translate-x-1!">
                {t("play")}
                <ArrowRightIcon size={16} weight="bold" />
              </span>
            </div>
          </Link>

          {/* coming soon */}
          <div className="flex! min-h-[300px]! flex-col! items-center! justify-center! gap-3! rounded-[28px]! border-2! border-dashed! border-gray-300! p-6! dark:border-white/15! text-center!">
            <span className="flex! h-12! w-12! items-center! justify-center! rounded-2xl! bg-hongbao-gold-50! text-hongbao-gold-700! dark:bg-night-gold/10! dark:text-night-gold!">
              <HourglassIcon size={24} weight="fill" />
            </span>
            <Text fw={700} className="text-lg! text-gray-800! dark:text-[#ece4da]!">
              {t("coming_soon_title")}
            </Text>
          </div>
        </div>
      </Container>

      <MobileBottomNav items={publicBottomNavItems} />
    </ClientLayout>
  );
};

export default GamesHubPage;
