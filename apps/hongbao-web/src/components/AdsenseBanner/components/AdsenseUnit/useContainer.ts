import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const useContainer = () => {
  const insRef = useRef<HTMLModElement>(null);

  useEffect(() => {
    const ins = insRef.current;
    // AdSense throws "All 'ins' elements already have ads" if one <ins> is
    // pushed twice (e.g. React StrictMode re-running effects in dev).
    if (!ins || ins.dataset.adsbygoogleStatus) return;
    try {
      // Queues the request; adsbygoogle.js processes the queue once it loads.
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.error("AdSense push failed", error);
    }
  }, []);

  return { insRef };
};

export default useContainer;
