"use client";

import useContainer from "@/components/VidstackRejectionGuard/useContainer";

/** Silences vidstack's harmless "provider destroyed" rejection on unmount.
 * Render it in <head> so it runs before Next's client bundle. */
const VidstackRejectionGuard: React.FC = () => {
  const { shouldRender, script } = useContainer();

  if (!shouldRender) return null;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
};

export default VidstackRejectionGuard;
