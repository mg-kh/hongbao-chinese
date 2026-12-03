import {
  EditorColor,
  isEditorColor,
} from "@/components/Inputs/CustomRichTextEditor/extensions/editorColors";
import { Extension } from "@tiptap/core";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    textColor: {
      setTextColor: (color: EditorColor) => ReturnType;
      unsetTextColor: () => ReturnType;
    };
  }
}

/**
 * Text color stored on the shared `textStyle` span (like font size) as a
 * color *name* - `<span data-text-color="red" style="color:
 * var(--rte-text-red)">` - instead of a hex. globals.css defines the
 * `--rte-text-*` variables per color scheme, so colored text stays readable
 * in light and dark mode.
 */
const TextColor = Extension.create({
  name: "textColor",

  addGlobalAttributes() {
    return [
      {
        types: ["textStyle"],
        attributes: {
          textColor: {
            default: null,
            parseHTML: (element) => {
              const color = element.getAttribute("data-text-color");
              return isEditorColor(color) ? color : null;
            },
            // The inline style is needed, not just decoration: TextStyle only
            // parses <span>s that have a `style` attribute, so without it the
            // color would be dropped when saved HTML is loaded back. It points
            // at a CSS variable, so it still follows the color scheme.
            renderHTML: (attributes) =>
              attributes.textColor
                ? {
                    "data-text-color": attributes.textColor,
                    style: `color: var(--rte-text-${attributes.textColor})`,
                  }
                : {},
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setTextColor:
        (color) =>
        ({ chain }) =>
          chain().setMark("textStyle", { textColor: color }).run(),
      unsetTextColor:
        () =>
        ({ chain }) =>
          chain()
            .setMark("textStyle", { textColor: null })
            .removeEmptyTextStyle()
            .run(),
    };
  },
});

export default TextColor;
