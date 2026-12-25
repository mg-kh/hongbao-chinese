import React from "react";
import InfoChip, { ChipTone, InfoChipProps } from "@/components/InfoChip/InfoChip";

interface Props extends Omit<InfoChipProps, "tone" | "children"> {
  value: boolean | null | undefined;
  /** Default "Yes". */
  trueLabel?: React.ReactNode;
  /** Default "No". */
  falseLabel?: React.ReactNode;
  /** Default "success". */
  trueTone?: ChipTone;
  /** Default "neutral". */
  falseTone?: ChipTone;
}

/** Yes/No, Active/Inactive, Published/Draft... one look for every flag. */
const BooleanChip: React.FC<Props> = ({
  value,
  trueLabel = "Yes",
  falseLabel = "No",
  trueTone = "success",
  falseTone = "neutral",
  ...props
}) => (
  <InfoChip tone={value ? trueTone : falseTone} {...props}>
    {value ? trueLabel : falseLabel}
  </InfoChip>
);

export default BooleanChip;
