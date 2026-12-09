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
              className="mt-4! text-[2.25rem]! leading-[1.08]! tracking-[-0.015em]! text-balance! text-[#2a1416]! sm:text-5xl! md:text-[3.75rem]! dark:text-[#f3ece9]!"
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

          {/* coming soon */}
          <div className="flex! min-h-[300px]! flex-col! items-center! justify-center! gap-3! rounded-[28px]! border-2! border-dashed! border-gray-300! p-6! text-center!">
            <span className="flex! h-12! w-12! items-center! justify-center! rounded-2xl! bg-hongbao-gold-50! text-hongbao-gold-700!">
              <HourglassIcon size={24} weight="fill" />
            </span>
            <Text fw={700} className="text-lg! text-gray-800!">
              {t("coming_soon_title")}
            </Text>
            <Text size="sm" c="gray.6" className="max-w-[300px]!">
              {t("coming_soon_body")}
            </Text>
          </div>
        </div>
      </Container>

      <MobileBottomNav items={publicBottomNavItems} />
    </ClientLayout>
  );
};

export default GamesHubPage;
