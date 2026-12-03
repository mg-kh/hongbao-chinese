// Built once: `toLocaleDateString` with options creates a new Intl formatter
// on every call, which adds up across list/table rows.
const blogDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** Formats an ISO date string as e.g. "12 Aug 2026". */
export const formatBlogDate = (iso: string) =>
  blogDateFormatter.format(new Date(iso));
