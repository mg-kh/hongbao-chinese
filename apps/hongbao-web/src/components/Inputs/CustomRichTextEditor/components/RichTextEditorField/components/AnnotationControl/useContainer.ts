import { RichTextEditorCommand } from "@/components/Inputs/CustomRichTextEditor/types/richTextEditor.type";
import { useRichTextEditorContext } from "@mantine/tiptap";
import { useState } from "react";

/**
 * Formatting available inside a note. No media (they would be tracked/deleted
 * by the note's own editor, not the main one) and no nested notes.
 */
export const ANNOTATION_EDITOR_COMMANDS: RichTextEditorCommand[] = [
  "bold",
  "italic",
  "underline",
  "strike",
  "textColor",
  "highlight",
  "fontSize",
  "bulletList",
  "orderedList",
  "alignLeft",
  "alignCenter",
  "alignRight",
  "link",
  "ruby",
];

/** Tiptap's empty doc is `<p></p>` - treat notes without any text as empty. */
const isEmptyHtml = (html: string) =>
  html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim() === "";

const useContainer = () => {
  const { editor } = useRichTextEditorContext();
  const [opened, setOpened] = useState(false);
  const [value, setValue] = useState("");

  const isActive = editor?.isActive("annotation") ?? false;

  const handleOpen = () => {
    if (!editor) return;
    // Grow the selection to the whole annotated word first, so editing an
    // existing note replaces it rather than splitting the mark.
    if (editor.isActive("annotation")) {
      editor.chain().extendMarkRange("annotation").run();
    }
    setValue((editor.getAttributes("annotation").note as string) || "");
    setOpened(true);
  };

  const handleClose = () => setOpened(false);

  const handleSave = () => {
    // The main editor keeps its selection while the modal has focus.
    if (isEmptyHtml(value)) {
      editor?.chain().focus().unsetAnnotation().run();
    } else {
      editor?.chain().focus().setAnnotation(value).run();
    }
    setOpened(false);
  };

  const handleRemove = () => {
    editor?.chain().focus().unsetAnnotation().run();
    setOpened(false);
  };

  return {
    opened,
    value,
    setValue,
    isActive,
    handleOpen,
    handleClose,
    handleSave,
    handleRemove,
  };
};

export default useContainer;
