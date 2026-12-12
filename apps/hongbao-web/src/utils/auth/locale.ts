import { routing } from "@/i18n/routing";

export type TLocale = (typeof routing.locales)[number];

const LOCALE_PREFIX = /^\/(en|mm)(?=\/|$)/;

/** The locale at the start of a path ("/en/shop" → "en"), or the default. */
export const localeFromPath = (pathname: string): TLocale =>
  (pathname.match(LOCALE_PREFIX)?.[1] as TLocale | undefined) ??
  routing.defaultLocale;

/** Auth pages in the user's language, e.g. "/en/sign-in". */
export const authUrls = (locale: string) => ({
  signIn: `/${locale}/sign-in`,
  signUp: `/${locale}/sign-up`,
  home: `/${locale}`,
});

/**
 * proxy.ts redirects. Each keeps the language of the page that was asked
 * for; `returnTo` adds `redirect_url` so the user comes back afterwards.
 */
const localized = (request: URL, path: string, returnTo = false) => {
  const url = new URL(`/${localeFromPath(request.pathname)}${path}`, request);
  if (returnTo) url.searchParams.set("redirect_url", request.href);
  return url;
};

export const signInRedirect = (request: URL) =>
  localized(request, "/sign-in", true);

export const finishingSetupRedirect = (request: URL) =>
  localized(request, "/finishing-setup", true);

export const unauthorizedRedirect = (request: URL) =>
  localized(request, "/unauthorized");

export const localizedRedirect = (request: URL, path: string) =>
  localized(request, path);
