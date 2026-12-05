/**
 * Vidstack's YouTube/Vimeo providers create a pending promise for every
 * iframe command (mute, setVolume, setPlaybackRate, seekTo...), but only
 * play/pause ever settle. When a player unmounts (e.g. navigating away from
 * the home page or /how-it-works, switching videos), `destroy()` rejects the
 * leftovers with the bare string "provider destroyed" and nothing catches
 * them, so they surface as an unhandled rejection ("Runtime Error: provider
 * destroyed").
 *
 * The rejection is harmless, so swallow exactly that one. The listener uses
 * the capture phase so it runs before Next's dev overlay handler (which does
 * not honour `defaultPrevented`); every other rejection passes through.
 *
 * It is installed once, when this module loads, and never removed. A
 * useEffect-based listener left gaps: when a player unmounts in the same
 * commit as this guard (locale switch, Fast Refresh, a provider remounting
 * its children), the rejections fired while no listener was attached.
 */
const VIDSTACK_DESTROYED = "provider destroyed";

const onUnhandledRejection = (event: PromiseRejectionEvent) => {
  if (event.reason !== VIDSTACK_DESTROYED) return;
  event.preventDefault();
  event.stopImmediatePropagation();
};

let installed = false;

const install = () => {
  if (installed || typeof window === "undefined") return;
  installed = true;
  window.addEventListener("unhandledrejection", onUnhandledRejection, {
    capture: true,
  });
};

install();

/** Kept as a hook so the guard component pulls this module in; installing
 * again is a no-op. */
const useContainer = () => {
  install();
};

export default useContainer;
