"use client";

import { Link } from "@/i18n/navigation";
import { cn } from "@/utils/cn";
import { Box, Image, Paper, Text } from "@mantine/core";
import type { Icon } from "@phosphor-icons/react";
import React from "react";

interface Props {
  title: string;
  /** Optional short text under the title, clamped to 2 lines. */
  description?: string | null;
  /** Cover image; falls back to `icon` on a `tileClass` tile of the same size. */
  thumbnail?: string | null;
  icon: Icon;
  /** Background/text classes for the fallback icon tile. */
  tileClass: string;
  /** Chips above the title (type, status, counts...). */
  badges?: React.ReactNode;
  /** Overlay pinned to the top-right corner of the cover, e.g. a status chip. */
  cornerBadge?: React.ReactNode;
  /** One-line detail under the title, e.g. an icon + date. */
  meta?: { icon: React.ReactNode; text: string } | null;
  /** Trailing action pinned to the bottom so cards in a row align. */
  footer?: React.ReactNode;
  /** Makes the whole card a link. */
  href?: string | null;
  /** Greyed-out look for expired / unavailable items. */
  muted?: boolean;
  /** Dashed gray frame, used together with `muted`. */
  dashed?: boolean;
}

/** Compact product card shared by the my-courses list and the mock test detail page. */
const ProductCard: React.FC<Props> = ({
  title,
  description,
  thumbnail,
  icon: TypeIcon,
  tileClass,
  badges,
  cornerBadge,
  meta,
  footer,
  href,
  muted = false,
  dashed = false,
}) => {
  const body = (
    <div className="flex flex-col h-full gap-3">
      <div className="relative shrink-0">
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt={title}
            loading="lazy"
            fit="cover"
            radius="md"
            className={cn(
              "w-full! aspect-video! shrink-0!",
              muted && "grayscale! opacity-70!",
            )}
          />
        ) : (
          <Box
            className={cn(
              "flex! items-center! justify-center! w-full! aspect-video! shrink-0! rounded-xl!",
              tileClass,
              muted && "grayscale! opacity-70!",
            )}
          >
            <TypeIcon size={40} weight="duotone" />
          </Box>
        )}
        {cornerBadge && (
          <div className="absolute top-2 right-2">{cornerBadge}</div>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-1.5">
        {badges && (
          <div className="flex flex-wrap items-center gap-1">{badges}</div>
        )}

        <Text
          size="sm"
          fw={700}
          lineClamp={2}
          c={muted ? "gray.6" : "dark.7"}
          className="leading-snug!"
        >
          {title}
        </Text>

        {description && (
          <Text size="xs" c="gray.6" lineClamp={2}>
            {description}
          </Text>
        )}

        {meta && (
          <div className="flex items-center gap-1 text-gray-500">
            {meta.icon}
            <Text size="xs" c="gray.6" lineClamp={1}>
              {meta.text}
            </Text>
          </div>
        )}
      </div>

      {footer}
    </div>
  );

  const cardClass = cn(
    "block! h-full! no-underline! border! border-gray-100! transition-all! duration-200!",
    href && "group! hover:border-hongbao-red-200! hover:shadow-sm!",
    muted && "bg-gray-50/70!",
    dashed && "border-dashed! border-gray-300!",
  );

  return href ? (
    <Paper component={Link} href={href} p={10} bdrs={12} className={cardClass}>
      {body}
    </Paper>
  ) : (
    <Paper p={10} bdrs={12} className={cardClass}>
      {body}
    </Paper>
  );
};

export default ProductCard;
