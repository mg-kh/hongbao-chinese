import {
  ANNOTATION_ATTRIBUTE,
  ANNOTATION_SELECTOR,
} from "@/components/Inputs/CustomRichTextEditor/extensions/Annotation";
import DOMPurify from "dompurify";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

const VIEWPORT_PADDING = 8;
const GAP = 8;
const HIDE_DELAY = 150;

interface Position {
  top: number;
  left: number;
}

const findAnnotation = (target: EventTarget | null) =>
  target instanceof Element ? target.closest<HTMLElement>(ANNOTATION_SELECTOR) : null;

/**
 * Watches `container` for hovers/taps on annotated text and positions a
 * popup (fixed, viewport-clamped) above the word - or below it when there
 * isn't room above.
 */
const useContainer = (container: HTMLElement | null) => {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [position, setPosition] = useState<Position | null>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelHide = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = null;
  }, []);

  const hide = useCallback(() => {
    cancelHide();
    setTarget(null);
    setPosition(null);
  }, [cancelHide]);

  const scheduleHide = useCallback(() => {
    cancelHide();
    hideTimer.current = setTimeout(hide, HIDE_DELAY);
  }, [cancelHide, hide]);

  const show = useCallback(
    (element: HTMLElement) => {
      cancelHide();
      setTarget(element);
    },
    [cancelHide],
  );

  useEffect(() => {
    if (!container) return;

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const annotation = findAnnotation(event.target);
      if (annotation) show(annotation);
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const annotation = findAnnotation(event.target);
      if (!annotation) return;
      const next = event.relatedTarget as Node | null;
      // Moving between child nodes of the same word, or into the popup itself.
      if (next && (annotation.contains(next) || popupRef.current?.contains(next))) return;
      scheduleHide();
    };

    // Touch devices have no hover - tapping the word toggles the popup.
    // Mouse clicks are left alone (hover already shows it, and in the editor
    // a click is for placing the cursor).
    const handleClick = (event: MouseEvent) => {
      if ((event as PointerEvent).pointerType === "mouse") return;
      const annotation = findAnnotation(event.target);
      if (!annotation) return;
      setTarget((current) => (current === annotation ? null : annotation));
    };

    container.addEventListener("pointerover", handlePointerOver);
    container.addEventListener("pointerout", handlePointerOut);
    container.addEventListener("click", handleClick);
    return () => {
      container.removeEventListener("pointerover", handlePointerOver);
      container.removeEventListener("pointerout", handlePointerOut);
      container.removeEventListener("click", handleClick);
    };
  }, [container, show, scheduleHide]);

  // While open: close on outside tap, Escape, scroll or resize.
  useEffect(() => {
    if (!target) return;

    const handlePointerDown = (event: PointerEvent) => {
      const node = event.target as Node;
      if (target.contains(node) || popupRef.current?.contains(node)) return;
      hide();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    // Scrolling the popup's own (overflowing) content must not close it -
    // only page/ancestor scrolls that would detach it from the word.
    const handleScroll = (event: Event) => {
      const node = event.target;
      if (node instanceof Node && popupRef.current?.contains(node)) return;
      hide();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", hide);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", hide);
    };
  }, [target, hide]);

  // Measure the rendered popup, then place it next to the word.
  useLayoutEffect(() => {
    const popup = popupRef.current;
    if (!target || !popup) return;

    const rect = target.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = popup;

    const fitsAbove = rect.top - height - GAP >= VIEWPORT_PADDING;
    const top = fitsAbove ? rect.top - height - GAP : rect.bottom + GAP;
    const left = Math.min(
      Math.max(rect.left + rect.width / 2 - width / 2, VIEWPORT_PADDING),
      window.innerWidth - width - VIEWPORT_PADDING,
    );

    setPosition({ top, left });
  }, [target]);

  useEffect(() => cancelHide, [cancelHide]);

  const rawNote = target?.getAttribute(ANNOTATION_ATTRIBUTE) ?? "";
  // The note is rich-text HTML from the editor - sanitize before rendering.
  const noteHtml = useMemo(() => (rawNote ? DOMPurify.sanitize(rawNote) : ""), [rawNote]);

  return {
    noteHtml,
    isOpen: Boolean(target && noteHtml),
    position,
    popupRef,
    cancelHide,
    scheduleHide,
  };
};

export default useContainer;
