/** Web app origins used when ALLOWED_ORIGINS isn't set. */
const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'https://localhost:3000',
  'https://hongbao-chinese.vercel.app',
];

/**
 * Origins of our web app, from ALLOWED_ORIGINS (comma-separated) or the
 * defaults. Used for CORS and as Clerk's `authorizedParties`, so the API only
 * accepts session tokens issued to our own web app.
 */
export const getAllowedOrigins = (
  value: string | undefined = process.env.ALLOWED_ORIGINS,
): string[] => {
  const origins = (value ?? '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  return origins.length > 0 ? origins : DEFAULT_ALLOWED_ORIGINS;
};
