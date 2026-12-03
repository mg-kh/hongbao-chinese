import type { EditorColor } from "@/components/Inputs/CustomRichTextEditor/extensions/editorColors";
import { useDisclosure } from "@mantine/hooks";
import { useRichTextEditorContext } from "@mantine/tiptap";
import { useEditorState } from "@tiptap/react";

const useContainer = () => {
  const { editor } = useRichTextEditorContext();
  const [opened, { toggle, close }] = useDisclosure(false);

  // Re-evaluated on every transaction so the active swatch follows the cursor.
  const activeColor = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      current?.isActive("highlight")
        ? ((current.getAttributes("highlight").color as EditorColor) ??
          null)
        : null,
  });

  const applyColor = (color: EditorColor) => {
    editor?.chain().focus().setHighlight({ color }).run();
    close();
  };

  const removeHighlight = () => {
    editor?.chain().focus().unsetHighlight().run();
    close();
  };

  return {
    opened,
    toggle,
    close,
    activeColor: activeColor ?? null,
    applyColor,
    removeHighlight,
  };
};

export default useContainer;
