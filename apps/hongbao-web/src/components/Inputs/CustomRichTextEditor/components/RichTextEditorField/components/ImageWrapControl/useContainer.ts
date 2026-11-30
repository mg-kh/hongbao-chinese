import type { ImageWrap } from "@/components/Inputs/CustomRichTextEditor/extensions/ResizableImage";
import { useRichTextEditorContext } from "@mantine/tiptap";
import { NodeSelection } from "@tiptap/pm/state";
import { useEditorState } from "@tiptap/react";

const useContainer = () => {
  const { editor } = useRichTextEditorContext();

  // `null` while the selection isn't an image, so the control can hide itself.
  const activeWrap = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const selection = current?.state.selection;
      if (!(selection instanceof NodeSelection) || selection.node.type.name !== "image") {
        return null;
      }
      return (selection.node.attrs.wrap as ImageWrap) || "none";
    },
  });

  const setWrap = (wrap: ImageWrap) => {
    editor?.chain().focus().setImageWrap(wrap).run();
  };

  return { activeWrap: activeWrap ?? null, setWrap };
};

export default useContainer;
