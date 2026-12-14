"use client";

import { useTranslations } from "next-intl";
import React from "react";
import useContainer from "@/components/FlashSaleCountdown/useContainer";

interface Props {
  /** ISO time the countdown runs to. */
  target: string;
  onEnd?: () => void;
  /** `md` for roomier spots such as the detail page's purchase card. */
  size?: "sm" | "md";
}

const pad = (n: number) => String(n).padStart(2, "0");

/** "2d 03 : 12 : 45" in dark tiles, like a flash-sale timer. */
const FlashSaleCountdown: React.FC<Props> = ({
  target,
  onEnd,
  size = "sm",
}) => {
  const t = useTranslations("Shop.FlashSale");
  const { ready, days, hours, minutes, seconds } = useContainer(target, onEnd);
  const textSize = size === "md" ? "text-sm" : "text-xs";
  const tile = `inline-flex items-center justify-center rounded-md bg-gray-900 font-bold tabular-nums text-white dark:text-black ${textSize} ${
    size === "md" ? "min-w-8 px-2 py-1" : "min-w-7 px-1.5 py-0.5"
  }`;
  const sep = `${textSize} font-bold text-gray-900`;
  const digits = (n: number) => (ready ? pad(n) : "--");

  return (
    <span
      className="inline-flex items-center gap-1"
      role="timer"
      aria-live="off"
    >
      {ready && days > 0 && (
        <span className={tile}>{t("days", { count: days })}</span>
      )}
      <span className={tile}>{digits(hours)}</span>
      <span className={sep}>:</span>
      <span className={tile}>{digits(minutes)}</span>
      <span className={sep}>:</span>
      <span className={tile}>{digits(seconds)}</span>
    </span>
  );
};

export default FlashSaleCountdown;
