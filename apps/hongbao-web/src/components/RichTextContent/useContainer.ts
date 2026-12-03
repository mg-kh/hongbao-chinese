import { useEffect, useMemo, useRef, useState } from "react";

const ADVERTISEMENT_SELECTOR = '[data-type="advertisement"]';

/**
 * Restores the blank lines the editor shows but the saved HTML loses.
 *
 * While editing, ProseMirror appends a `<br class="ProseMirror-trailingBreak">`
 * to every empty textblock and to any textblock that ends in a hard break, so
 * the line has height. `editor.getHTML()` omits that helper, and in plain HTML
 * `<p></p>` collapses to zero height and a trailing `<br>` adds no new line -
 * so an Enter on an empty line (or a Shift+Enter at the end of a line)
 * vanished on public pages. Re-adding the same `<br>` renders identically.
 */
const restoreTrailingBreaks = (html: string) =>
  html
    // hard break at the end of a paragraph -> the break plus its empty line
    // (runs first so the <br> added below isn't doubled)
    .replace(/<br\s*\/?>(?=<\/p>)/g, "<br><br>")
    // empty paragraph -> one empty line
    .replace(/<p(\s[^>]*)?><\/p>/g, "<p$1><br></p>");

/**
 * Lazy-loads images embedded in the stored HTML so long articles/lessons don't
 * fetch every image up front. Skips <img> tags that already set `loading`.
 */
const lazyLoadImages = (html: string) =>
  html.replace(/<img\b(?![^>]*\sloading=)/gi, '<img loading="lazy" decoding="async"');

const useContainer = (rawHtml: string) => {
  const html = useMemo(() => lazyLoadImages(restoreTrailingBreaks(rawHtml)), [rawHtml]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [advertisementSlots, setAdvertisementSlots] = useState<HTMLElement[]>([]);
  // State (not just the ref) so AnnotationPopup re-binds once the div mounts.
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  // The editor persists `advertisement` nodes as empty placeholder divs (no
  // AdSense script in the stored HTML) - after each (re)render of the raw
  // HTML we find those divs and portal `AdsenseBanner` into them instead.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const slots = Array.from(container.querySelectorAll<HTMLElement>(ADVERTISEMENT_SELECTOR));
    slots.forEach((slot) => {
      slot.innerHTML = "";
    });
    setAdvertisementSlots(slots);
    setContainer(container);
  }, [html]);

  return { html, containerRef, container, advertisementSlots };
};

export default useContainer;
