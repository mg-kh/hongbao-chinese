import GlobalProvider from "@/providers/GlobalProvider";
import SafeColorSchemeScript from "@/components/MiscellaneousComponents/SafeColorSchemeScript/SafeColorSchemeScript";
import { mantineHtmlProps } from "@mantine/core";
import "@vidstack/react/player/styles/base.css";
import "@vidstack/react/player/styles/default/layouts/video.css";
import "@vidstack/react/player/styles/default/theme.css";
import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { Noto_Sans_Myanmar } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/constants/site";

const myanmarFont = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "700"],
  display: "swap",
  // Exposed as a CSS variable and slotted into Mantine's font stack (see
  // CustomMantineProvider). Mantine sets font-family on <body>, so a plain
  // className on <html> never reached any text. No metric-adjusted fallback:
  // it is an Arial alias without a unicode-range and would hijack Latin text.
  adjustFontFallback: false,
  variable: "--font-myanmar",
});

export const metadata: Metadata = {
  // Lets pages use relative URLs for canonical / Open Graph / Twitter tags.
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | Hong Bao` },
  description: "Chinese online class",
  applicationName: "Hong Bao",
  openGraph: { type: "website", siteName: SITE_NAME },
  twitter: { card: "summary_large_image" },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Hong Bao",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5222D" },
    { media: "(prefers-color-scheme: dark)", color: "#141112" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  return (
    <html
      lang={locale === "mm" ? "my" : "en"}
      className={`${myanmarFont.variable} h-full antialiased scroll-smooth`}
      {...mantineHtmlProps}
    >
      <head>
        <SafeColorSchemeScript />
      </head>
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider>
          <GlobalProvider>{children}</GlobalProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
