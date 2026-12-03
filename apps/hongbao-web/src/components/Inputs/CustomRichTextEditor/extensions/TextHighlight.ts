import {
  EditorColor,
  isEditorColor,
} from "@/components/Inputs/CustomRichTextEditor/extensions/editorColors";
import Highlight from "@tiptap/extension-highlight";

/**
 * Multicolor highlight that saves a color *name* (`<mark data-color="yellow">`)
 * instead of the default inline `background-color`. The actual color comes
 * from `--rte-highlight-*` CSS variables in globals.css, which switch between
 * light and dark palettes - so saved content stays readable in both modes
 * (an inline hex would be baked in for one of them).
 */
const TextHighlight = Highlight.extend({
  addAttributes() {
    return {
      color: {
        default: "yellow" satisfies EditorColor,
        parseHTML: (element) => {
          const color = element.getAttribute("data-color");
          return isEditorColor(color) ? color : "yellow";
        },
        renderHTML: (attributes) => ({ "data-color": attributes.color }),
      },
    };
  },
}).configure({ multicolor: true });

export default TextHighlight;
