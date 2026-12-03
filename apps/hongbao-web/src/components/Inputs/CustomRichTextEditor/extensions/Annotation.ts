import { Mark, mergeAttributes } from "@tiptap/core";

export interface AnnotationOptions {
  HTMLAttributes: Record<string, unknown>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    annotation: {
      setAnnotation: (note: string) => ReturnType;
      unsetAnnotation: () => ReturnType;
    };
  }
}

/** Attribute the note is stored in - read by `AnnotationPopup` on hover. */
export const ANNOTATION_ATTRIBUTE = "data-annotation";
export const ANNOTATION_SELECTOR = `span[${ANNOTATION_ATTRIBUTE}]`;

/**
 * Inline note attached to a selected range of text. Saved as
 * `<span data-annotation="...">word</span>`; readers see the note in a popup
 * when they hover (or tap) the word - see `AnnotationPopup`.
 */
const Annotation = Mark.create<AnnotationOptions>({
  name: "annotation",

  // Same reasoning as Ruby: typing next to an annotated word shouldn't
  // silently extend the annotated range.
  inclusive: false,

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      note: {
        default: "",
        parseHTML: (element) => element.getAttribute(ANNOTATION_ATTRIBUTE) ?? "",
        renderHTML: (attributes) => ({ [ANNOTATION_ATTRIBUTE]: attributes.note }),
      },
    };
  },

  parseHTML() {
    return [{ tag: ANNOTATION_SELECTOR }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["span", mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0];
  },

  addCommands() {
    return {
      setAnnotation:
        (note: string) =>
        ({ commands }) =>
          commands.setMark(this.name, { note }),
      unsetAnnotation:
        () =>
        ({ commands }) =>
          commands.unsetMark(this.name, { extendEmptyMarkRange: true }),
    };
  },
});

export default Annotation;
