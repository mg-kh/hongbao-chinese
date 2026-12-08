import { Paper } from "@mantine/core";
import { createPortal } from "react-dom";
import useContainer from "@/components/AnnotationPopup/useContainer";

interface Props {
  /** Element whose annotated text (`span[data-annotation]`) should show the popup. */
  container: HTMLElement | null;
}

/**
 * Hover (desktop) / tap (touch) popup for notes added with the rich text
 * editor's "popup note" control.
 */
const AnnotationPopup: React.FC<Props> = ({ container }) => {
  const { noteHtml, isOpen, position, popupRef, cancelHide, scheduleHide } =
    useContainer(container);

  if (!isOpen) return null;

  // Plain createPortal (not Mantine's Portal, which mounts a render late):
  // the popup must exist in the DOM when the layout effect measures it.
  return createPortal(
    <Paper
      ref={popupRef}
      role="tooltip"
      shadow="md"
      radius="md"
      withBorder
      onMouseEnter={cancelHide}
      onMouseLeave={scheduleHide}
      className="fixed z-1000 max-h-80 w-max max-w-[min(22rem,calc(100vw-1rem))] overflow-y-auto overscroll-contain px-4 py-3"
      style={{
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        // Rendered invisible first to measure, then placed.
        visibility: position ? "visible" : "hidden",
      }}
    >
      <div
        className="rte-content whitespace-pre-wrap wrap-break-word"
        dangerouslySetInnerHTML={{ __html: noteHtml }}
      />
    </Paper>,
    document.body,
  );
};

export default AnnotationPopup;
