import RichTextEditorField from "@/components/Inputs/CustomRichTextEditor/components/RichTextEditorField/RichTextEditorField";
import { Button, Modal } from "@mantine/core";
import { RichTextEditor } from "@mantine/tiptap";
import { NoteIcon } from "@phosphor-icons/react";
import { memo } from "react";
import useContainer, { ANNOTATION_EDITOR_COMMANDS } from "@/components/Inputs/CustomRichTextEditor/components/RichTextEditorField/components/AnnotationControl/useContainer";

const AnnotationControl: React.FC = () => {
  const {
    opened,
    value,
    setValue,
    isActive,
    handleOpen,
    handleClose,
    handleSave,
    handleRemove,
  } = useContainer();

  return (
    <>
      <RichTextEditor.Control
        onClick={handleOpen}
        active={isActive}
        aria-label="Add popup note"
        title="Add popup note"
      >
        <NoteIcon size={16} />
      </RichTextEditor.Control>

      <Modal
        opened={opened}
        onClose={handleClose}
        title={isActive ? "Edit popup note" : "Add popup note"}
        size="lg"
        centered
        // Above the main editor's bubble menu (z-1000), which stays mounted
        // while this modal is open. The note editor's own bubble menu renders
        // inside the modal, so it still stacks on top of the modal content.
        zIndex={1100}
      >
        <div className="flex flex-col gap-3">
          {/* Remounted on every open (Modal unmounts closed content), so it
              always seeds from the current note. */}
          <RichTextEditorField
            value={value}
            onChange={setValue}
            label="Shown when readers hover this text"
            minHeight={160}
            commands={ANNOTATION_EDITOR_COMMANDS}
            showHeader
          />
          <div className="flex justify-end gap-2">
            {isActive && (
              <Button variant="subtle" color="red" onClick={handleRemove}>
                Remove note
              </Button>
            )}
            <Button variant="default" onClick={handleClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save</Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default memo(AnnotationControl);
