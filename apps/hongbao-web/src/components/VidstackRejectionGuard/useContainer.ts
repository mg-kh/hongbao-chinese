import { useEffect } from "react";

/**
 * Vidstack's YouTube/Vimeo providers create a pending promise for every
 * iframe command (mute, setVolume, setPlaybackRate, seekTo...), but only
 * play/pause ever settle. When a player unmounts (e.g. navigating away from
 * the home page or /how-it-works), `destroy()` rejects the leftovers with the
 * bare string "provider destroyed" and nothing catches them, so they surface
 * as an unhandled rejection ("Runtime Error: provider destroyed").
 *
 * The rejection is harmless, so swallow exactly that one. The listener uses
 * the capture phase so it runs before Next's dev overlay handler (which does
 * not honour `defaultPrevented`); every other rejection passes through.
 */
const VIDSTACK_DESTROYED = "provider destroyed";

const useContainer = () => {
  useEffect(() => {
    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (event.reason !== VIDSTACK_DESTROYED) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };

    window.addEventListener("unhandledrejection", onUnhandledRejection, {
      capture: true,
    });
    return () =>
      window.removeEventListener("unhandledrejection", onUnhandledRejection, {
        capture: true,
      });
  }, []);
};

export default useContainer;
