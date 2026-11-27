import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Badge, Paper, Text } from "@mantine/core";
import { IconGripVertical } from "@tabler/icons-react";
import React from "react";

interface Props {
  id: string;
  label: string;
  /** 1-based place of the word in the answer. */
  position: number;
}

/** Answer word chip: the whole chip is the drag handle; its word comes from
 * the question, so it isn't editable here. */
const SortableWord: React.FC<Props> = ({ id, label, position }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <Paper
      ref={setNodeRef}
      withBorder
      radius="md"
      {...attributes}
      {...listeners}
      aria-label={`${label}, position ${position}. Drag to reorder`}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 1 : undefined,
      }}
      className={`flex cursor-grab touch-none items-center gap-2 py-1.5 pl-1.5 pr-3 select-none active:cursor-grabbing ${
        isDragging ? "opacity-80 shadow-lg" : "hover:shadow-sm"
      }`}
    >
      <Badge size="md" radius="sm" variant="light" className="min-w-6!">
        {position}
      </Badge>
      <Text fw={500}>{label}</Text>
      <IconGripVertical size={14} className="text-gray-400" />
    </Paper>
  );
};

export default SortableWord;
