import { useRichTextEditorContext } from "@mantine/tiptap";
import { useEditorState } from "@tiptap/react";
import { TEXT_STYLES } from "@/components/Inputs/CustomRichTextEditor/extensions/textStyles";
import { RichTextEditorCommand } from "@/components/Inputs/CustomRichTextEditor/types/richTextEditor.type";

const PARAGRAPH = "paragraph";

const useContainer = (enabledCommands: RichTextEditorCommand[]) => {
  const { editor } = useRichTextEditorContext();
  const styles = TEXT_STYLES.filter((style) =>
    enabledCommands.includes(style.command),
  );

  // Re-renders only when the active style changes, not on every keystroke.
  const value = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      if (!current) return PARAGRAPH;
      return (
        TEXT_STYLES.find((style) => style.isActive(current))?.command ??
        PARAGRAPH
      );
    },
  });

  const data = [
    { value: PARAGRAPH, label: "Text" },
    ...styles.map((style) => ({ value: style.command, label: style.label })),
  ];

  const handleChange = (next: string | null) => {
    if (!editor || !next) return;
    const style = styles.find((s) => s.command === next);
    const chain = editor.chain().focus();
    (style ? style.apply(chain) : chain.setParagraph()).run();
  };

  return { data, value: value ?? PARAGRAPH, handleChange };
};

export default useContainer;
