import { decodeEscapedHtml } from "@/utils/decodeEscapedHtml";
import { Box, Text } from "@mantine/core";
import { CheckIcon } from "@phosphor-icons/react";
import React from "react";

interface Props {
  index: number;
  /** Rich-text option label. */
  label: string;
  selected: boolean;
  onClick: () => void;
  compact?: boolean;
}

/** A - B - C … so options are referable and easier to scan. */
const optionLetter = (i: number) => String.fromCharCode(65 + i);

/** One lettered, selectable answer option. */
const ChoiceOption: React.FC<Props> = ({
  index,
  label,
  selected,
  onClick,
  compact = false,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={selected}
    className={`flex! items-center! w-full! appearance-none! overflow-visible! text-left! border! cursor-pointer! transition-all! duration-200! ease-out! ${
      compact
        ? "gap-2.5! rounded-xl! px-3! py-2!"
        : "gap-3! rounded-2xl! px-4! py-3.5!"
    } ${
      selected
        ? "border-hongbao-red-500! bg-hongbao-cream-50! ring-1! ring-hongbao-red-300!"
        : "border-gray-200! bg-surface! hover:border-hongbao-red-200! hover:bg-gray-50!"
    }`}
  >
    <Box
      className={`flex! items-center! justify-center! shrink-0! text-xs! font-bold! transition-colors! duration-200! ${
        compact ? "w-6! h-6! rounded-md!" : "w-8! h-8! rounded-lg!"
      } ${
        selected
          ? "bg-hongbao-red-600! text-white!"
          : "bg-gray-100! text-gray-500!"
      }`}
    >
      {selected ? (
        <CheckIcon size={compact ? 13 : 15} weight="bold" />
      ) : (
        optionLetter(index)
      )}
    </Box>
    <Text
      component="div"
      size={compact ? "sm" : undefined}
      className="rte-content flex-1!"
      dangerouslySetInnerHTML={{
        __html: decodeEscapedHtml(label),
      }}
    />
  </button>
);

export default ChoiceOption;
