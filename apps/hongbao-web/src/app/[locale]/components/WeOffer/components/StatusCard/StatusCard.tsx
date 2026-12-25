import { Link } from "@/i18n/navigation";
import { Badge, Box, Text } from "@mantine/core";
import { IconArrowRight } from "@tabler/icons-react";
import React from "react";

export type StatusCardColor =
  "red" | "gold" | "orange" | "maroon" | "brown" | "cream";

interface Props {
  title: string;
  description: string;
  tag: string;
  ctaLabel: string;
  href: string;
  icon: React.ElementType<{ className?: string }>;
  count?: number;
  color?: StatusCardColor;
}

const accents: Record<
  StatusCardColor,
  {
    tile: string;
    glow: string;
    border: string;
    text: string;
    tag: string;
    blob: string;
    bar: string;
  }
> = {
  red: {
    tile: "from-hongbao-red-500! to-hongbao-maroon-600!",
    glow: "hover:shadow-[0_22px_45px_-22px_rgba(245,34,45,0.55)]!",
    border: "hover:border-hongbao-red-200! dark:hover:border-hongbao-red-900!",
    text: "text-hongbao-red-600! dark:text-night-red!",
    tag: "bg-hongbao-red-50! text-hongbao-red-700! ring-hongbao-red-100! dark:bg-hongbao-red-500/10! dark:text-night-red! dark:ring-hongbao-red-500/20!",
    blob: "bg-hongbao-red-200/40!",
    bar: "from-hongbao-red-500! to-hongbao-maroon-600!",
  },
  gold: {
    tile: "from-hongbao-gold-500! to-hongbao-orange-600!",
    glow: "hover:shadow-[0_22px_45px_-22px_rgba(230,185,60,0.6)]!",
    border:
      "hover:border-hongbao-gold-300! dark:hover:border-hongbao-gold-900!",
    text: "text-hongbao-gold-800! dark:text-night-gold!",
    tag: "bg-hongbao-gold-50! text-hongbao-gold-800! ring-hongbao-gold-200! dark:bg-hongbao-gold-500/10! dark:text-night-gold! dark:ring-hongbao-gold-500/20!",
    blob: "bg-hongbao-gold-200/50!",
    bar: "from-hongbao-gold-500! to-hongbao-orange-600!",
  },
  orange: {
    tile: "from-hongbao-orange-500! to-hongbao-red-600!",
    glow: "hover:shadow-[0_22px_45px_-22px_rgba(242,106,27,0.55)]!",
    border:
      "hover:border-hongbao-orange-200! dark:hover:border-hongbao-orange-900!",
    text: "text-hongbao-orange-600! dark:text-night-orange!",
    tag: "bg-hongbao-orange-50! text-hongbao-orange-700! ring-hongbao-orange-100! dark:bg-hongbao-orange-500/10! dark:text-night-orange! dark:ring-hongbao-orange-500/20!",
    blob: "bg-hongbao-orange-200/40!",
    bar: "from-hongbao-orange-500! to-hongbao-red-600!",
  },
  maroon: {
    tile: "from-hongbao-maroon-500! to-hongbao-brown-700!",
    glow: "hover:shadow-[0_22px_45px_-22px_rgba(122,31,31,0.5)]!",
    border:
      "hover:border-hongbao-maroon-200! dark:hover:border-hongbao-maroon-900!",
    text: "text-hongbao-maroon-600! dark:text-night-maroon!",
    tag: "bg-hongbao-maroon-50! text-hongbao-maroon-700! ring-hongbao-maroon-100! dark:bg-hongbao-maroon-500/10! dark:text-night-maroon! dark:ring-hongbao-maroon-500/20!",
    blob: "bg-hongbao-maroon-200/40!",
    bar: "from-hongbao-maroon-500! to-hongbao-brown-700!",
  },
  brown: {
    tile: "from-hongbao-brown-500! to-hongbao-maroon-700!",
    glow: "hover:shadow-[0_22px_45px_-22px_rgba(115,61,34,0.5)]!",
    border:
      "hover:border-hongbao-brown-200! dark:hover:border-hongbao-brown-900!",
    text: "text-hongbao-brown-600! dark:text-night-brown!",
    tag: "bg-hongbao-brown-50! text-hongbao-brown-700! ring-hongbao-brown-100! dark:bg-hongbao-brown-500/10! dark:text-night-brown! dark:ring-hongbao-brown-500/20!",
    blob: "bg-hongbao-brown-200/40!",
    bar: "from-hongbao-brown-500! to-hongbao-maroon-700!",
  },
  cream: {
    tile: "from-hongbao-cream-600! to-hongbao-brown-500!",
    glow: "hover:shadow-[0_22px_45px_-22px_rgba(191,133,94,0.55)]!",
    border:
      "hover:border-hongbao-cream-500! dark:hover:border-hongbao-brown-800!",
    text: "text-hongbao-cream-900! dark:text-night-brown!",
    tag: "bg-hongbao-cream-100! text-hongbao-cream-900! ring-hongbao-cream-300! dark:bg-hongbao-cream-500/10! dark:text-night-brown! dark:ring-hongbao-cream-500/20!",
    blob: "bg-hongbao-cream-400/40!",
    bar: "from-hongbao-cream-600! to-hongbao-brown-500!",
  },
};

/**
 * Feature card for the "We Generously Offer" section. Compact icon-beside-text
 * row on mobile, stacked card from `sm`. The whole card is a link.
 */
const StatusCard: React.FC<Props> = ({
  title,
  description,
  tag,
  ctaLabel,
  href,
  icon: Icon,
  count,
  color = "red",
}) => {
  const accent = accents[color];

  return (
    <Link
      href={href}
      className={`group relative flex h-full overflow-hidden rounded-[20px] border border-gray-200 dark:border-white/10 bg-surface no-underline! transition-all duration-300 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hongbao-red-500 ${accent.border} ${accent.glow}`}
    >
      {/* accent bar that grows across the top on hover */}
      <Box
        className={`pointer-events-none absolute top-0 left-0 h-[3px] w-0 bg-gradient-to-r ${accent.bar} transition-[width] duration-500 ease-out group-hover:w-full`}
      />
      {/* colour wash that blooms on hover */}
      <Box
        className={`pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${accent.blob}`}
      />

      <div className="relative flex w-full gap-4 p-4 sm:flex-col sm:gap-0 sm:p-7">
        <div className="flex shrink-0 items-start justify-between sm:w-full">
          <Box
            className={`flex! items-center! justify-center! shrink-0! w-12! h-12! sm:w-14! sm:h-14! rounded-2xl! bg-gradient-to-br! ${accent.tile} text-white! shadow-md! transition-transform! duration-300! ease-out! group-hover:scale-110! group-hover:-rotate-3!`}
          >
            <Icon className="w-[22px]! h-[22px]! sm:w-[26px]! sm:h-[26px]!" />
          </Box>
          <Badge
            size="md"
            radius="xl"
            className={`hidden! sm:inline-flex! normal-case! tracking-wide! ring-1! ${accent.tag}`}
          >
            {tag}
          </Badge>
        </div>

        <div className="flex min-w-0 flex-1 flex-col sm:mt-6">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Text
              fw={800}
              c={"gray.9"}
              className="text-base! sm:text-lg! leading-snug!"
            >
              {count ? (
                <span className={`mr-1.5 ${accent.text}`}>{count}+</span>
              ) : null}
              {title}
            </Text>
            <Badge
              size="xs"
              radius="xl"
              className={`sm:hidden! normal-case! tracking-wide! ring-1! ${accent.tag}`}
            >
              {tag}
            </Badge>
          </div>

          <Text
            c={"gray.6"}
            className="mt-1.5! sm:mt-2! text-sm! leading-relaxed!"
          >
            {description}
          </Text>

          <span
            className={`mt-auto hidden sm:inline-flex items-center gap-1.5 pt-5 text-sm font-semibold ${accent.text}`}
          >
            {ctaLabel}
            <IconArrowRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </span>
        </div>

        {/* mobile: chevron hint instead of a text CTA */}
        <IconArrowRight
          size={18}
          className={`self-center shrink-0 sm:hidden opacity-60 transition-transform duration-300 group-hover:translate-x-0.5 ${accent.text}`}
        />
      </div>
    </Link>
  );
};

export default StatusCard;
