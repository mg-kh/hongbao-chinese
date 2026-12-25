import { createPortal } from "react-dom";
import AdsenseBanner from "@/components/AdsenseBanner/AdsenseBanner";
import AnnotationPopup from "@/components/AnnotationPopup/AnnotationPopup";
import useContainer from "@/components/RichTextContent/useContainer";

interface Props {
  html: string;
  className?: string;
}

/**
 * Renders HTML produced by CustomRichTextEditor for a public/published audience.
 * The editor's `advertisement` node is stored as an empty placeholder div, so
 * this replaces each one with the reusable `AdsenseBanner` component.
 */
const RichTextContent: React.FC<Props> = ({ html, className }) => {
  const { html: renderedHtml, containerRef, container, advertisementSlots } =
    useContainer(html);

  return (
    <>
      <div
        ref={containerRef}
        // Keep author-typed spacing, matching the editor (.ProseMirror is pre-wrap).
        className={`flow-root whitespace-pre-wrap ${className ?? ""}`}
        dangerouslySetInnerHTML={{ __html: renderedHtml }} />
      {/* The key goes on the portal itself (3rd arg), not on its child. */}
      {advertisementSlots.map((slot, index) => createPortal(<AdsenseBanner />, slot, String(index)))}
      <AnnotationPopup container={container} />
    </>
  );
};

export default RichTextContent;
