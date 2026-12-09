import { useSyncExternalStore } from "react";

/**
 * Vidstack's YouTube/Vimeo providers create a pending promise for every
 * iframe command (mute, setVolume, setPlaybackRate, seekTo...), but only
 * play/pause ever settle. When a player unmounts (e.g. navigating away from
 * the home page or /how-it-works, switching videos), `destroy()` rejects the
 * leftovers with the bare string "provider destroyed" and nothing catches
 * them, so they surface as an unhandled rejection ("Runtime Error: provider
 * destroyed").
 *
 * The rejection is harmless, so swallow exactly that one; every other
 * rejection passes through.
 *
 * The listener must be registered BEFORE Next's dev overlay listener: at the
 * window target, browsers run `unhandledrejection` listeners in registration
 * order (`capture: true` does not move it ahead), and Next's handler ignores
 * `defaultPrevented`. Next registers its handler while its client bundle
 * boots, so a listener installed from a React module always lands after it.
 * Hence this runs as an inline <head> script, which executes while the HTML
 * is parsed, ahead of Next's async chunks. `stopImmediatePropagation` then keeps the
 * event from ever reaching Next's handler.
 */
const GUARD_SCRIPT = `(function(){
if (window.__vidstackRejectionGuard) return;
window.__vidstackRejectionGuard = true;
window.addEventListener("unhandledrejection", function (e) {
  if (e.reason !== "provider destroyed") return;
  e.preventDefault();
  e.stopImmediatePropagation();
}, { capture: true });
})();`;

const subscribe = () => () => {};

/**
 * The root layout lives under `[locale]`, so switching language remounts it
 * on the client. React 19 warns when a <script> is created client-side (it
 * never executes there anyway), so it is rendered only during SSR /
 * hydration. The listener installed on the first page load stays for the
 * life of the document.
 */
const useContainer = () => {
  const shouldRender = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );

  return { shouldRender, script: GUARD_SCRIPT };
};

export default useContainer;
