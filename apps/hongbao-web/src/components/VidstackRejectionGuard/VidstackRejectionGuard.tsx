"use client";

import useContainer from "./useContainer";

/** Silences vidstack's harmless "provider destroyed" rejection on unmount. */
const VidstackRejectionGuard: React.FC = () => {
  useContainer();

  return null;
};

export default VidstackRejectionGuard;
