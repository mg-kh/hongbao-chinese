import type { Metadata } from "next";
import { NO_INDEX } from "@/lib/seo.server";

// page.tsx is a client component and can't export metadata.
export const metadata: Metadata = NO_INDEX;

export default function FinishingSetupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
