"use client";

import { Badge, BadgeProps, MantineSize } from "@mantine/core";
import {
  CheckCircleIcon,
  InfoIcon,
  MinusCircleIcon,
  SparkleIcon,
  WarningCircleIcon,
  XCircleIcon,
  type Icon,
} from "@phosphor-icons/react";
import React from "react";

/**
 * What a chip *means*, not what color it is. Each tone owns a hue and a
 * default icon, so status never relies on color alone.
 */
export type ChipTone =
  "success" | "warning" | "danger" | "info" | "neutral" | "brand" | "accent";

export const CHIP_TONES: Record<ChipTone, { color: string; icon?: Icon }> = {
  success: { color: "green", icon: CheckCircleIcon },
  warning: { color: "orange", icon: WarningCircleIcon },
  danger: { color: "hongbao-red", icon: XCircleIcon },
  info: { color: "blue", icon: InfoIcon },
  neutral: { color: "gray", icon: MinusCircleIcon },
  brand: { color: "hongbao-red", icon: SparkleIcon },
  accent: { color: "grape" },
};

const ICON_SIZE: Record<MantineSize, number> = {
  xs: 10,
  sm: 12,
  md: 13,
  lg: 15,
  xl: 17,
};

export interface InfoChipProps extends Omit<BadgeProps, "leftSection"> {
  /** Semantic tone - picks hue + default icon. Default "neutral". */
  tone?: ChipTone;
  /**
   * Leading icon. Omit for the tone's default, `false` for none, or pass a
   * Phosphor icon component / any node (from a server component pass an
   * element, e.g. `icon={<StarIcon size={12} />}` - functions can't cross).
   */
  icon?: Icon | React.ReactNode | false;
  /** Show a small status dot instead of an icon (e.g. live / active). */
  dot?: boolean;
  /** Gently pulse the dot - use for "live" or in-progress states only. */
  pulse?: boolean;
  children?: React.ReactNode;
}

const isIconComponent = (v: unknown): v is Icon =>
  typeof v === "function" ||
  (typeof v === "object" && v !== null && "$$typeof" in v && "render" in v);

/**
 * App-wide chip: soft tinted pill with a same-hue hairline border, an icon
 * or dot for meaning, and AA-contrast ink in both color schemes.
 * Use `color` to override the tone's hue (e.g. category colors).
 */
const InfoChip: React.FC<InfoChipProps> = ({
  tone = "neutral",
  color,
  icon,
  dot,
  pulse,
  size = "sm",
  children,
  ...props
}) => {
  const meta = CHIP_TONES[tone];
  const iconSize = ICON_SIZE[size as MantineSize] ?? 12;
  const resolved = icon === undefined ? meta.icon : icon;

  let left: React.ReactNode = null;
  if (dot) {
    left = (
      <span
        className="hb-chip-dot"
        data-pulse={pulse || undefined}
        aria-hidden
      />
    );
  } else if (resolved && isIconComponent(resolved)) {
    const IconCmp = resolved;
    left = <IconCmp size={iconSize} weight="fill" aria-hidden />;
  } else if (resolved) {
    left = resolved;
  }

  return (
    <Badge
      variant="light"
      color={color ?? meta.color}
      size={size}
      leftSection={left}
      {...props}
    >
      {children}
    </Badge>
  );
};

export default InfoChip;
