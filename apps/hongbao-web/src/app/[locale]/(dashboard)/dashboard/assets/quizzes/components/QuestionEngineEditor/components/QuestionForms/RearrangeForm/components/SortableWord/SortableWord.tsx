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

/** Answer word chip, laid out in one row: drag handle, position, word. The
 * whole chip is draggable; its word comes from the question, so it isn't
 * editable here. */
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
      className={`flex! flex-row! flex-nowrap! cursor-grab touch-none items-center! gap-2! py-1.5 pl-2 pr-3 select-none whitespace-nowrap active:cursor-grabbing ${
        isDragging ? "opacity-80 shadow-lg" : "hover:shadow-sm"
      }`}
    >
      <IconGripVertical size={14} className="shrink-0 text-gray-400" />
      <Badge
        size="md"
        radius="sm"
        variant="light"
        className="min-w-6! shrink-0"
      >
        {position}
      </Badge>
      <Text fw={500}>{label}</Text>
    </Paper>
  );
};

export default SortableWord;
