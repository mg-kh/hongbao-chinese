"use client";

import React, { RefObject } from "react";
import useContainer from "@/app/[locale]/blogs/[slug]/components/ReadingProgress/useContainer";

interface Props {
  /** The article body; progress runs from its top to its bottom. */
  targetRef: RefObject<HTMLElement | null>;
}

/** Thin progress bar pinned to the top of the viewport while reading. */
const ReadingProgress: React.FC<Props> = ({ targetRef }) => {
  const { barRef } = useContainer(targetRef);

  return (
    <div
      aria-hidden
      className="pointer-events-none! fixed! inset-x-0! top-0! z-[300]! h-[3px]!"
    >
      <div
        ref={barRef}
        className="h-full! origin-left! bg-gradient-to-r! from-hongbao-red-500! to-hongbao-gold-500! dark:from-night-red! dark:to-night-gold!"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
};

export default ReadingProgress;
