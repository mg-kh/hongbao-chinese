"use client";

import React from "react";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfFrame/useContainer";

interface Props {
  /** Blob URL of the PDF to show. Ownership passes to this component. */
  url: string;
  /** Called each time a new PDF has loaded and is on screen. */
  onReady?: () => void;
}

/**
 * Double-buffered PDF viewer: updates swap in only once fully loaded, so the
 * preview never flashes blank. Iframes stay in fixed slots because moving one
 * in the DOM would reload it.
 */
const PdfFrame: React.FC<Props> = ({ url, onReady }) => {
  const { srcs, active, handleLoad } = useContainer(url, onReady);

  return (
    <div className="relative h-full w-full">
      {([0, 1] as const).map((slot) => {
        const src = srcs[slot];
        if (!src) return null;
        const visible = slot === active;
        return (
          <iframe
            key={slot}
            title="Worksheet preview"
            src={src}
            onLoad={() => handleLoad(slot)}
            aria-hidden={!visible}
            tabIndex={visible ? 0 : -1}
            className={`absolute inset-0 h-full w-full border-0 ${
              visible
                ? "z-[1] opacity-100"
                : "pointer-events-none z-0 opacity-0"
            }`}
          />
        );
      })}
    </div>
  );
};

export default PdfFrame;
