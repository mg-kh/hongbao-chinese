import { Noto_Serif, Noto_Serif_Myanmar } from "next/font/google";

const latinSerif = Noto_Serif({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const myanmarSerif = Noto_Serif_Myanmar({
  subsets: ["myanmar"],
  weight: ["600", "700"],
  display: "swap",
});

/**
 * Display serif for editorial headlines (blog titles). Latin glyphs come from
 * Noto Serif, Burmese glyphs fall through to Noto Serif Myanmar.
 */
export const editorialSerifFamily = `${latinSerif.style.fontFamily}, ${myanmarSerif.style.fontFamily}, Georgia, serif`;
