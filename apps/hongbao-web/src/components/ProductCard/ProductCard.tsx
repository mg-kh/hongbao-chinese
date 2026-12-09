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
  /** `grid`: cover on top (default). `list`: compact row, cover on the left. */
  layout?: "grid" | "list";
}

/**
 * Compact product card shared by the my-courses list and the mock test detail page.
 * Renders as a grid tile or, with `layout="list"`, as a horizontal row.
 */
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
  layout = "grid",
}) => {
  const isList = layout === "list";

  const cover = thumbnail ? (
    <Image
      src={thumbnail}
      alt={title}
      loading="lazy"
      fit="cover"
      radius={isList ? "sm" : "md"}
      className={cn(
        "w-full! aspect-video! shrink-0!",
        muted && "grayscale! opacity-70!",
      )}
    />
  ) : (
    <Box
      className={cn(
        "flex! items-center! justify-center! w-full! aspect-video! shrink-0!",
        isList ? "rounded-md!" : "rounded-xl!",
        tileClass,
        muted && "grayscale! opacity-70!",
      )}
    >
      <TypeIcon size={isList ? 20 : 40} weight="duotone" />
    </Box>
  );

  const metaLine = meta && (
    <div className="flex min-w-0 items-center gap-1 text-gray-500">
      <span className="shrink-0">{meta.icon}</span>
      <Text size="xs" c="gray.6" lineClamp={1}>
        {meta.text}
      </Text>
    </div>
  );

  // compact row: small cover | title over badges + meta | action
  const listBody = (
    <div className="flex items-center gap-2.5">
      <div className="w-16 shrink-0 sm:w-20">{cover}</div>

      <div className="min-w-0 flex-1 space-y-1">
        <Text
          size="sm"
          fw={700}
          lineClamp={1}
          c={muted ? "gray.6" : "var(--hb-text)"}
          className="leading-snug!"
        >
          {title}
        </Text>
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          {badges}
          {cornerBadge}
          {metaLine}
        </div>
      </div>

      {footer && <div className="shrink-0">{footer}</div>}
    </div>
  );

  const gridBody = (
    <div className="flex flex-col h-full gap-3">
      <div className="relative shrink-0">
        {cover}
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
          c={muted ? "gray.6" : "var(--hb-text)"}
          className="leading-snug!"
        >
          {title}
        </Text>

        {description && (
          <Text size="xs" c="gray.6" lineClamp={2}>
            {description}
          </Text>
        )}

        {metaLine}
      </div>

      {footer}
    </div>
  );

  const body = isList ? listBody : gridBody;

  const cardClass = cn(
    "block! h-full! no-underline! border! border-gray-100! transition-all! duration-200!",
    href && "group! hover:border-hongbao-red-200! hover:shadow-sm!",
    muted && "bg-gray-50/70!",
    // not clickable: signal it on hover
    !href && muted && "cursor-not-allowed!",
    dashed && "border-dashed! border-gray-300!",
  );

  return href ? (
    <Paper
      component={Link}
      href={href}
      p={isList ? 8 : 10}
      bdrs={12}
      className={cardClass}
    >
      {body}
    </Paper>
  ) : (
    <Paper p={isList ? 8 : 10} bdrs={12} className={cardClass}>
      {body}
    </Paper>
  );
};

export default ProductCard;
