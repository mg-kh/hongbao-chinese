import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { TextInput } from "@mantine/core";
import { IconGripVertical } from "@tabler/icons-react";
import React from "react";

interface Props {
  id: string;
  label: string;
  /** 1-based place of the word in the answer. */
  position: number;
}

/** Answer word slot: styled like the question slot, but read-only because its
 * word comes from the question. Drag the handle to reorder. */
const SortableWord: React.FC<Props> = ({ id, label, position }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 1 : undefined,
      }}
      className={`relative rounded-md ${isDragging ? "opacity-80 shadow-lg" : ""}`}
    >
      <TextInput
        value={label}
        readOnly
        w={120}
        radius="md"
        leftSectionPointerEvents="auto"
        leftSectionWidth={28}
        leftSection={
          <span
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={`${label}, position ${position}. Drag to reorder`}
            className="flex cursor-grab touch-none items-center text-gray-400 hover:text-gray-600 active:cursor-grabbing"
          >
            <IconGripVertical size={16} />
          </span>
        }
      />
    </div>
  );
};

export default SortableWord;
