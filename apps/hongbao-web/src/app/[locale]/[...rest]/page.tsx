import { notFound } from "next/navigation";

// Catch-all for unknown paths under a locale (e.g. /en/unknown). Without it,
// Next.js would skip [locale]/not-found.tsx and fall back to the global 404.
export default function CatchAllPage() {
  notFound();
}
