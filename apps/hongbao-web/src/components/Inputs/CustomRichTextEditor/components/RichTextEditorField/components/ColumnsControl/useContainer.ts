import { findParentColumns } from "@/components/Inputs/CustomRichTextEditor/extensions/Columns";
import { useRichTextEditorContext } from "@mantine/tiptap";
import { useEditorState } from "@tiptap/react";

const useContainer = () => {
  const { editor } = useRichTextEditorContext();

  // Re-evaluated on every editor transaction so the control reflects the
  // column layout the cursor is currently in.
  const activeCount = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      if (!current) return null;
      const columns = findParentColumns(current.state);
      return columns ? (columns.node.attrs.count as number) : null;
    },
  });

  const setColumns = (count: number) => {
    editor?.chain().focus().setColumns(count).run();
  };

  const unsetColumns = () => {
    editor?.chain().focus().unsetColumns().run();
  };

  return {
    activeCount: activeCount ?? null,
    setColumns,
    unsetColumns,
  };
};

export default useContainer;
