import type React from "react";
import type { TTextPart } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/flash-map/relations";

/** Shrinks long words so they stay inside their node. */
export const wordSize = (word: string, base: number) =>
  word.length <= 3 ? base : Math.max(11, base - (word.length - 3) * 3);

/** `word` cut into parts, with every `char` marked as a hit. */
export const wordParts = (word: string, char?: string): TTextPart[] =>
  Array.from(word).map((ch) => ({ text: ch, hit: !!char && ch === char }));

/** Keyboard handler running `action` on Enter / Space, like a button. */
export const onActivateKey =
  (action: () => void) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  };
