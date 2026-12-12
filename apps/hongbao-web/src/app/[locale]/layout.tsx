import GlobalProvider from "@/providers/GlobalProvider";
import VidstackRejectionGuard from "@/components/VidstackRejectionGuard/VidstackRejectionGuard";
import SafeColorSchemeScript from "@/components/MiscellaneousComponents/SafeColorSchemeScript/SafeColorSchemeScript";
import { mantineHtmlProps } from "@mantine/core";
import { GoogleAnalytics } from "@next/third-parties/google";
import "@vidstack/react/player/styles/base.css";
import "@vidstack/react/player/styles/default/layouts/video.css";
import "@vidstack/react/player/styles/default/theme.css";
import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import "@/fonts/misans.css";
import "@/app/[locale]/globals.css";
import { SITE_NAME, SITE_URL, SITE_VERIFICATION } from "@/constants/site";
import { routing } from "@/i18n/routing";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  // Lets pages use relative URLs for canonical / Open Graph / Twitter tags.
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | Hong Bao` },
  description:
    "Learn Mandarin Chinese online with HSK 1–5 courses, lessons, mock tests and spaced-repetition flashcards.",
  applicationName: "Hong Bao",
  publisher: SITE_NAME,
  category: "education",
  // Stop iOS Safari turning numbers (prices, HSK levels) into phone links.
  formatDetection: { telephone: false, email: false, address: false },
  // Let Google show large image previews and full snippets in results.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    ...(SITE_VERIFICATION.google ? { google: SITE_VERIFICATION.google } : {}),
    ...(SITE_VERIFICATION.yandex ? { yandex: SITE_VERIFICATION.yandex } : {}),
    ...(SITE_VERIFICATION.bing
      ? { other: { "msvalidate.01": SITE_VERIFICATION.bing } }
      : {}),
  },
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
    { media: "(prefers-color-scheme: dark)", color: "#171412" },
  ],
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  // Unknown first segments (e.g. /unknown.txt) would otherwise render the
  // home page with a 200; send them to app/not-found.tsx instead.
  if (!hasLocale(routing.locales, (await params).locale)) notFound();
  const locale = await getLocale();
  return (
    <html
      lang={locale === "mm" ? "my" : "en"}
      className="h-full antialiased scroll-smooth"
      {...mantineHtmlProps}
    >
      {/* Browser extensions (e.g. LocatorJS) inject attributes on <head>
          before hydration; ignore those attribute mismatches. */}
      <head suppressHydrationWarning>
        <VidstackRejectionGuard />
        <SafeColorSchemeScript />
      </head>
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider>
          <GlobalProvider locale={locale}>{children}</GlobalProvider>
        </NextIntlClientProvider>
      </body>
      {process.env.NEXT_PUBLIC_GA_ID ? (
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
      ) : null}
    </html>
  );
}
