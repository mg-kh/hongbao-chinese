import { Text } from "@mantine/core";
import React from "react";

interface Props {
  /** Shown as an engraved label in the middle of the cover. */
  label: string;
}

/**
 * Cover for posts without an image: the same warm mesh + grain as the article
 * hero, with the category set between gold hairlines. Fills its parent, so the
 * parent must be `relative` and sized.
 */
const CoverFallback: React.FC<Props> = ({ label }) => {
  return (
    <div className="hb-article-hero absolute! inset-0! flex! items-center! justify-center! px-6!">
      <div className="hb-grain pointer-events-none! absolute! inset-0!" />
      <div className="relative! flex! max-w-full! items-center! gap-3!">
        <span className="h-px! w-6! shrink-0! bg-hongbao-gold-500/70! dark:bg-night-gold/50!" />
        <Text
          truncate
          className="text-[0.65rem]! font-semibold! uppercase! tracking-[0.24em]! text-hongbao-gold-800! dark:text-night-gold!"
        >
          {label}
        </Text>
        <span className="h-px! w-6! shrink-0! bg-hongbao-gold-500/70! dark:bg-night-gold/50!" />
      </div>
    </div>
  );
};

export default CoverFallback;
