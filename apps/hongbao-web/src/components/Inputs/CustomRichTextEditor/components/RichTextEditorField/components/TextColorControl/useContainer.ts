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
      (current?.getAttributes("textStyle").textColor as EditorColor) ?? null,
  });

  const applyColor = (color: EditorColor) => {
    editor?.chain().focus().setTextColor(color).run();
    close();
  };

  const removeColor = () => {
    editor?.chain().focus().unsetTextColor().run();
    close();
  };

  return {
    opened,
    toggle,
    close,
    activeColor: activeColor ?? null,
    applyColor,
    removeColor,
  };
};

export default useContainer;
