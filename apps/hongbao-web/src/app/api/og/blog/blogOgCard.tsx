import { SITE_NAME } from "@/constants/site";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Satori (behind ImageResponse) only ships a Latin font, so Burmese / Chinese
 * titles would render as boxes. Pull just the glyphs we need from Google Fonts
 * (TTF, which Satori can read); any failure falls back to the default font.
 */
const loadGoogleFont = async (family: string, text: string) => {
  try {
    const css = await (
      await fetch(
        `https://fonts.googleapis.com/css2?family=${family}:wght@700&text=${encodeURIComponent(text)}`,
      )
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
};

const FONT_FAMILIES = [
  { name: "Noto Sans", family: "Noto+Sans" },
  { name: "Noto Sans Myanmar", family: "Noto+Sans+Myanmar" },
  { name: "Noto Sans SC", family: "Noto+Sans+SC" },
];

const loadFonts = async (text: string) => {
  const loaded = await Promise.all(
    FONT_FAMILIES.map(async (f) => ({
      name: f.name,
      data: await loadGoogleFont(f.family, text),
    })),
  );
  return loaded
    .filter((f): f is { name: string; data: ArrayBuffer } => !!f.data)
    .map((f) => ({ ...f, weight: 700 as const, style: "normal" as const }));
};

type Props = {
  title: string;
  eyebrow?: string;
  footer?: string;
};

/** Branded 1200x630 share card in the Hong Bao red/gold palette. */
export const renderBlogOgCard = async ({ title, eyebrow, footer }: Props) => {
  const brand = SITE_NAME;
  const fonts = await loadFonts(`${title}${eyebrow ?? ""}${footer ?? ""}${brand}`);
  const titleSize = title.length > 60 ? 52 : title.length > 30 ? 64 : 76;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #F5222D 0%, #7A1020 100%)",
          color: "#FFFFFF",
          fontFamily: fonts.map((f) => f.name).join(", ") || undefined,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "#FAAD14",
              color: "#7A1020",
              fontSize: 40,
            }}
          >
            HB
          </div>
          {eyebrow && (
            <div
              style={{
                display: "flex",
                padding: "8px 20px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.16)",
                fontSize: 28,
              }}
            >
              {eyebrow}
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: titleSize,
            lineHeight: 1.25,
            maxHeight: 360,
            overflow: "hidden",
          }}
        >
          {title}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 28,
            color: "rgba(255,255,255,0.85)",
          }}
        >
          <div style={{ display: "flex" }}>{brand}</div>
          {footer && <div style={{ display: "flex" }}>{footer}</div>}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts,
      headers: {
        // Crawlers fetch this once per share; let the CDN keep it a while.
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
      },
    },
  );
};
