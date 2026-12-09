/**
 * Public origin of the web app, used for absolute URLs in metadata
 * (canonical, Open Graph, sitemap). Social crawlers need absolute URLs, so set
 * NEXT_PUBLIC_SITE_URL in every deployed environment.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

export const SITE_NAME = "Hong Bao - Chinese Online Class";

/** App locale -> Open Graph locale (`mm` is the app's code for Burmese). */
export const OG_LOCALE: Record<string, string> = {
  en: "en_US",
  mm: "my_MM",
};

/**
 * Public contact + social profiles shown in the footer. Leave a value empty to
 * hide that entry - the footer never renders a dead icon.
 */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";

export const SOCIAL_LINKS = {
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "",
  tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL ?? "",
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "",
} as const;

/**
 * Search-console ownership tokens (just the content value of the meta tag).
 * Empty = tag not rendered.
 */
export const SITE_VERIFICATION = {
  google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? "",
  bing: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ?? "",
  yandex: process.env.NEXT_PUBLIC_YANDEX_SITE_VERIFICATION ?? "",
} as const;
