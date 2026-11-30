import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ActionIcon, Tooltip } from "@mantine/core";
import { IconGripVertical, IconX } from "@tabler/icons-react";
import React from "react";
import { Control, FieldValues } from "react-hook-form";

interface Props {
  id: string;
  name: string;
  control: Control<FieldValues>;
  onRemove: () => void;
}

const SortableQuestionSlot: React.FC<Props> = ({
  id,
  name,
  control,
  onRemove,
}) => {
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
      className={`group relative rounded-md ${isDragging ? "opacity-80 shadow-lg" : ""}`}
    >
      <CustomTextInput
        control={control}
        name={name}
        placeholder="Word"
        w={120}
        radius="md"
        leftSectionPointerEvents="auto"
        leftSectionWidth={28}
        leftSection={
          <span
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label="Drag to reorder"
            className="flex cursor-grab touch-none items-center text-gray-400 hover:text-gray-600 active:cursor-grabbing"
          >
            <IconGripVertical size={16} />
          </span>
        }
      />
      <Tooltip label="Remove word" withArrow>
        <ActionIcon
          size="sm"
          radius="xl"
          color="red"
          aria-label="Remove word"
          className="absolute! -right-2 -top-2 shadow-sm"
          onClick={onRemove}
        >
          <IconX size={12} />
        </ActionIcon>
      </Tooltip>
    </div>
  );
};

export default SortableQuestionSlot;
