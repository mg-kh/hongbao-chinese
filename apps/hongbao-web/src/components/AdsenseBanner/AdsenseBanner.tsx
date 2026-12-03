import React from "react";
import AdsensePlaceholder from "@/components/AdsenseBanner/components/AdsensePlaceholder/AdsensePlaceholder";
import AdsenseUnit from "@/components/AdsenseBanner/components/AdsenseUnit/AdsenseUnit";

const AD_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID; // "ca-pub-XXXXXXXXXXXXXXXX"
const AD_SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID; // in-article ad unit id

/**
 * Rendered wherever a published `advertisement` node (from CustomRichTextEditor)
 * appears in content. Shows a real AdSense unit when the client + slot env vars
 * are set; otherwise (local dev, previews) it falls back to a placeholder card.
 */
const AdsenseBanner: React.FC = () => {
  if (!AD_CLIENT || !AD_SLOT) return <AdsensePlaceholder />;
  return <AdsenseUnit client={AD_CLIENT} slot={AD_SLOT} />;
};

export default AdsenseBanner;
