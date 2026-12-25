"use client";

import {
  Badge,
  createTheme,
  CSSVariablesResolver,
  MantineProvider,
  Text,
  Title,
} from "@mantine/core";
import { ModalsProvider } from "@mantine/modals";
import { Notifications } from "@mantine/notifications";
import React from "react";

interface Props {
  children: React.ReactNode;
}

/**
 * Dark mode palette ("lamplight") - warm sepia charcoal tuned for night
 * reading: no pure black, parchment text (~12-13:1) instead of glaring
 * off-white, softened low-chroma accents.
 * Only emitted under [data-mantine-color-scheme="dark"], so light mode keeps
 * Mantine's defaults.
 * Mirrors the Tailwind overrides in globals.css.
 */
const DARK_SHADES = [
  "#E2D9CF", // 0 text
  "#CBC0B4", // 1 secondary text
  "#988D82", // 2 dimmed
  "#7A7067", // 3 placeholder / faint
  "#3A332E", // 4 borders
  "#2F2925", // 5 hover
  "#28231f", // 6 inputs / raised
  "#1F1B18", // 7 body / paper / cards
  "#171412", // 8 page background
  "#11100E", // 9 deepest (footer)
];

/** Gray ramp inverted for dark: low shades are backgrounds, high are text. */
const DARK_GRAYS = [
  "#171412",
  "#28231f",
  "#342D29",
  "#453D37",
  "#7A7067",
  "#988D82",
  "#B3A89C",
  "#CBC0B4",
  "#DCD3C9",
  "#E2D9CF",
];

const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {},
  dark: {
    ...Object.fromEntries(
      DARK_SHADES.map((c, i) => [`--mantine-color-dark-${i}`, c]),
    ),
    ...Object.fromEntries(
      DARK_GRAYS.map((c, i) => [`--mantine-color-gray-${i}`, c]),
    ),
    // gray component variants would otherwise resolve to inverted shades
    "--mantine-color-gray-filled": "#3A332E",
    "--mantine-color-gray-filled-hover": "#453D37",
    "--mantine-color-gray-light": "rgba(226, 217, 207, 0.07)",
    "--mantine-color-gray-light-hover": "rgba(226, 217, 207, 0.11)",
    "--mantine-color-gray-light-color": "#CBC0B4",
    "--mantine-color-gray-outline": "#574E47",
    "--mantine-color-gray-outline-hover": "rgba(226, 217, 207, 0.05)",
    "--mantine-color-gray-text": "#B3A89C",
    "--mantine-color-default-color": "var(--mantine-color-dark-0)",
    "--mantine-color-bright": "#ECE4DA",
    // pastel brand tints for "light" variants - deep, low-chroma
    "--mantine-color-hongbao-red-light": "rgba(235, 154, 143, 0.12)",
    "--mantine-color-hongbao-red-light-hover": "rgba(235, 154, 143, 0.18)",
    "--mantine-color-hongbao-red-light-color": "#EB9A8F",
    "--mantine-color-hongbao-red-text": "#EB9A8F",
    "--mantine-color-hongbao-gold-light": "rgba(223, 193, 119, 0.12)",
    "--mantine-color-hongbao-gold-light-hover": "rgba(223, 193, 119, 0.18)",
    "--mantine-color-hongbao-gold-light-color": "#DFC177",
    "--mantine-color-hongbao-orange-light": "rgba(235, 169, 119, 0.12)",
    "--mantine-color-hongbao-orange-light-hover": "rgba(235, 169, 119, 0.18)",
    "--mantine-color-hongbao-orange-light-color": "#EBA977",
  },
});

/**
 * Latin text keeps the system UI font. None of these system fonts carries
 * Burmese glyphs, so the browser falls through to Noto Sans Myanmar for
 * them (loaded in [locale]/layout.tsx). Without this, Burmese rendered in
 * whatever OS fallback happened to exist, with clipped stacked marks.
 */
// MiSans covers English, Chinese and Burmese under one family name
// (see src/fonts/misans.css); system fonts only show while slices load.
const FONT_STACK = "MiSans, sans-serif, Apple Color Emoji, Segoe UI Emoji";

const theme = createTheme({
  fontFamily: FONT_STACK,
  headings: { fontFamily: FONT_STACK },
  // defaultRadius: 15,
  // dark: shade 7 (#B71C1C) for filled brand buttons - still vivid, but
  // without the glare of #F5222D on a near-black page
  primaryShade: { light: 6, dark: 7 },
  colors: {
    "hongbao-red": [
      "#FFE5E5",
      "#FFB8B8",
      "#FF8A8A",
      "#FF5C5C",
      "#FF3D3D",
      "#F5222D",
      "#D91E26",
      "#B71C1C",
      "#8C1515",
      "#660F0F",
    ],
    "hongbao-maroon": [
      "#F5E6E6",
      "#E0B3B3",
      "#CC8080",
      "#B84D4D",
      "#A31F1F",
      "#7A1F1F",
      "#661A1A",
      "#521414",
      "#3D0F0F",
      "#2A0A0A",
    ],
    "hongbao-gold": [
      "#FFF4D6",
      "#FFE8A3",
      "#FFDC70",
      "#FFD04D",
      "#F5C542",
      "#E6B93C",
      "#CC9F33",
      "#B3862B",
      "#996D22",
      "#80541A",
    ],
    "hongbao-orange": [
      "#FFF0E6",
      "#FFD1B3",
      "#FFB380",
      "#FF944D",
      "#FF7A26",
      "#F26A1B",
      "#D95F18",
      "#B84F14",
      "#993F10",
      "#7A300C",
    ],
    "hongbao-cream": [
      "#FFF8F2",
      "#FFF0E5",
      "#FFE6D4",
      "#FFDCC2",
      "#FFD1B0",
      "#FFC69E",
      "#F2B488",
      "#D99D73",
      "#BF855E",
      "#A66D49",
    ],

    "hongbao-brown": [
      "#F2E6E0",
      "#D9BFB3",
      "#BF9985",
      "#A67357",
      "#8C4D2A",
      "#733D22",
      "#5C311B",
      "#452514",
      "#2E180D",
      "#1A0D07",
    ],
  },
  components: {
    Button: {
      styles: {
        root: {
          borderRadius: "15px",
        },
      },
    },
    ActionIcon: {
      styles: {
        root: {
          borderRadius: "6px",
        },
      },
    },
    // App-wide chip look, taken from the blog's FEATURED tag: pastel fill,
    // same-hue hairline border, deep ink, small uppercase tracked label.
    // Scheme switching lives in `.hb-chip` (globals.css); semantic wrapper
    // in components/InfoChip.
    Badge: Badge.extend({
      defaultProps: { variant: "light", radius: "xl" },
      classNames: { root: "hb-chip" },
      styles: {
        root: {
          textTransform: "uppercase",
          fontWeight: 600,
          letterSpacing: "0.16em",
        },
      },
      vars: (theme, props) => {
        const variant = props.variant ?? "light";
        const color = props.color ?? theme.primaryColor;
        // Only soft variants of named palette colors; filled, gradient and
        // raw CSS colors keep Mantine's defaults.
        if (
          (variant !== "light" && variant !== "outline") ||
          !theme.colors[color]
        ) {
          return { root: {} };
        }
        const c = (shade: number) => `var(--mantine-color-${color}-${shade})`;
        // Ink: gray reads best at 7, pale yellows need 9, the rest 8
        // (gold-8 is the FEATURED tag's text-hongbao-gold-800).
        const ink =
          color === "gray" ? 7 : ["yellow", "lime"].includes(color) ? 9 : 8;
        const pastel = `var(--mantine-color-${color}-light-color)`;
        return {
          root: {
            "--badge-bg":
              variant === "light" ? "var(--hb-chip-bg)" : "transparent",
            "--badge-color": "var(--hb-chip-ink)",
            "--badge-bd": "1px solid var(--hb-chip-bd)",
            // light scheme
            "--hb-chip-bg-l": c(0),
            "--hb-chip-ink-l": c(ink),
            "--hb-chip-bd-l": `color-mix(in srgb, ${c(3)} 70%, transparent)`,
            // dark scheme
            "--hb-chip-bg-d": `var(--mantine-color-${color}-light)`,
            "--hb-chip-ink-d": pastel,
            "--hb-chip-bd-d": `color-mix(in srgb, ${pastel} 30%, transparent)`,
          } as Record<string, string>,
        };
      },
    }),
    // Button: Button.extend({
    //   defaultProps: {
    //     color: "dark.1",
    //     c: "dark.9",
    //     variant: "filled",
    //   },
    // }),
    Text: Text.extend({
      defaultProps: {
        // dark.9 in light mode, off-white in dark mode (see globals.css)
        c: "var(--hb-text)",
        // ff: "JetBrains Mono",
      },
    }),
    Title: Title.extend({
      defaultProps: {
        c: "var(--hb-text)",
        // ff: "Playfair Display",
      },
    }),
  },
});

const CustomMantineProvider: React.FC<Props> = ({ children }) => {
  return (
    <MantineProvider theme={theme} cssVariablesResolver={cssVariablesResolver}>
      <ModalsProvider>
        <Notifications position="top-right" />
        {children}
      </ModalsProvider>
    </MantineProvider>
  );
};

export default CustomMantineProvider;
