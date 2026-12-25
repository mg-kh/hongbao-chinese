const FINISHING_SETUP = /^\/((en|mm)\/)?finishing-setup\/?$/;

/**
 * Turns a `redirect_url` into a path on this site, or `fallback`. Links to
 * other websites (and back to the setup page itself) are refused, so the
 * parameter can't be used to send people elsewhere.
 */
export const toSafeRedirect = (
  raw: string | null,
  origin: string,
  fallback: string,
): string => {
  if (!raw) return fallback;
  try {
    const url = new URL(raw, origin);
    if (url.origin !== origin) return fallback;
    if (FINISHING_SETUP.test(url.pathname)) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
};
