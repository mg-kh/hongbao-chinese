"use client";

import React from "react";
import Script from "next/script";
import useContainer from "@/components/AdsenseBanner/components/AdsenseUnit/useContainer";

interface Props {
  client: string;
  slot: string;
}

const AdsenseUnit: React.FC<Props> = ({ client, slot }) => {
  const { insRef } = useContainer();

  return (
    <>
      {/* next/script dedupes by id, so several ad slots on a page load it once. */}
      <Script
        id="adsbygoogle-js"
        async
        strategy="afterInteractive"
        crossOrigin="anonymous"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
      />
      <ins
        ref={insRef}
        className="adsbygoogle block text-center"
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-layout="in-article"
        data-ad-format="fluid"
      />
    </>
  );
};

export default AdsenseUnit;
