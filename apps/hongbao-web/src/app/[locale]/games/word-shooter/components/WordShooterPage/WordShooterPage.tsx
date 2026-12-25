"use client";

import GameStage from "@/app/[locale]/games/word-shooter/components/GameStage/GameStage";
import ResultScreen from "@/app/[locale]/games/word-shooter/components/ResultScreen/ResultScreen";
import StartScreen from "@/app/[locale]/games/word-shooter/components/StartScreen/StartScreen";
import useContainer from "@/app/[locale]/games/word-shooter/components/WordShooterPage/useContainer";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { useTranslations } from "next-intl";
import React from "react";

const WordShooterPage: React.FC = () => {
  const tCrumb = useTranslations("Games.Breadcrumb");
  const t = useTranslations("Games.WordShooter");
  const {
    phase,
    gameKey,
    result,
    levelOptions,
    selectedLevel,
    setPickedLevel,
    vocab,
    settings,
    setSettings,
    loadingLevels,
    loadingWords,
    canStart,
    startGame,
    finishGame,
    backToMenu,
  } = useContainer();

  return (
    <ClientLayout hideFooterOnMobile px={{ base: 10, sm: 16 }}>
      <div className="py-3! lg:py-5!">
        {/* hidden mid-game: the play field needs the full height */}
        {phase !== "playing" && (
          <div
            className={`mx-auto! mb-4! ${phase === "over" ? "max-w-[720px]!" : "max-w-[880px]!"}`}
          >
            <CustomBreadCrumb
              links={[
                { label: tCrumb("home"), href: "/", isActive: true },
                { label: tCrumb("games"), href: "/games", isActive: true },
                { label: t("title"), href: "", isActive: false },
              ]}
            />
          </div>
        )}
        {phase === "intro" && (
          <StartScreen
            levelOptions={levelOptions}
            selectedLevel={selectedLevel}
            onSelectLevel={setPickedLevel}
            settings={settings}
            onChangeSettings={setSettings}
            loadingLevels={loadingLevels}
            loadingWords={loadingWords}
            canStart={canStart}
            onStart={startGame}
          />
        )}
        {phase === "playing" && (
          <GameStage
            key={gameKey}
            vocab={vocab}
            settings={settings}
            onGameOver={finishGame}
            onRestart={startGame}
            onQuit={backToMenu}
          />
        )}
        {phase === "over" && result && (
          <ResultScreen
            result={result}
            deckName={selectedLevel?.label ?? ""}
            duration={settings.duration}
            onPlayAgain={startGame}
            onBackToMenu={backToMenu}
          />
        )}
      </div>
    </ClientLayout>
  );
};

export default WordShooterPage;
