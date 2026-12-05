/** Suggested banner gradients for Dashboard > General > Festive Greetings. */
export const FESTIVE_GRADIENT_PRESETS = [
  { name: "Lucky red", from: "#8c1515", to: "#d91e26" },
  { name: "Red & gold", from: "#b71c1c", to: "#e6b93c" },
  { name: "Ember", from: "#3d0f0f", to: "#b84f14" },
  { name: "Imperial gold", from: "#996d22", to: "#ffd04d" },
  { name: "Jade", from: "#0f4c5c", to: "#2a9d8f" },
  { name: "Midnight", from: "#141b3c", to: "#3d3f8f" },
  { name: "Plum", from: "#231942", to: "#9d4e8f" },
  { name: "Ocean", from: "#1d3557", to: "#457b9d" },
  { name: "Peach blossom", from: "#ff8a8a", to: "#ffd1b3" },
  { name: "Cream", from: "#fff4d6", to: "#ffd04d" },
] as const;

export const DEFAULT_FESTIVE_GRADIENT = FESTIVE_GRADIENT_PRESETS[0];

/** Every colour used by the presets, as swatches for the colour inputs. */
export const FESTIVE_COLOR_SWATCHES = [
  ...new Set(FESTIVE_GRADIENT_PRESETS.flatMap((p) => [p.from, p.to])),
];

export const festiveGradient = (from: string, to: string) =>
  `linear-gradient(120deg, ${from}, ${to})`;

const luminance = (hex: string) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Text colours that stay readable on the chosen gradient. */
export const festiveTextColors = (from: string, to: string) => {
  const isLight = (luminance(from) + luminance(to)) / 2 > 0.4;
  return isLight
    ? { greeting: "#521414", text: "rgba(61,15,15,0.85)", sparkle: "#e6b93c" }
    : {
        greeting: "#fff4d6",
        text: "rgba(255,255,255,0.9)",
        sparkle: "#fff4d6",
      };
};
