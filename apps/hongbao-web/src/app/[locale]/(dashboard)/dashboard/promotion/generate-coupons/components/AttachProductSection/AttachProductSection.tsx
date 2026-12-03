"use client";

import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import FormSectionWrapper from "@/components/Inputs/FormSectionWrapper/FormSectionWrapper";
import { ActionIcon, Flex } from "@mantine/core";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import { map } from "lodash";
import { Control, FieldValues, useWatch } from "react-hook-form";

type TOption = { label: string; value: string };

type Props<T extends FieldValues> = {
  control: Control<T>;
  /** Field-array name, e.g. "courses". */
  name: string;
  /** Key holding the product id inside each row, e.g. "courseId". */
  idKey: string;
  fields: { id: string }[];
  options: TOption[];
  sectionTitle: string;
  label: string;
  placeholder: string;
  onAppend: () => void;
  onRemove: (index: number) => void;
};

/**
 * A list of product dropdowns (one per row) with add/remove controls.
 * Each option can be picked only once across the rows.
 */
const AttachProductSection = <T extends FieldValues>({
  control,
  name,
  idKey,
  fields,
  options,
  sectionTitle,
  label,
  placeholder,
  onAppend,
  onRemove,
}: Props<T>) => {
  const rows = useWatch({ control, name: name as never }) as
    Record<string, string>[] | undefined;
  const selectedIds = map(rows, (r) => r?.[idKey]);

  return (
    <FormSectionWrapper sectionTitle={sectionTitle}>
      {fields.map((f, i) => (
        <Flex key={f.id} gap={10} align="flex-end">
          <DropDownInput
            name={`${name}.${i}.${idKey}` as never}
            control={control}
            data={options.filter(
              (opt) =>
                opt.value === selectedIds[i] ||
                !selectedIds.includes(opt.value),
            )}
            label={i === 0 ? label : undefined}
            placeholder={placeholder}
            searchable
            clearable
            className="flex-1!"
          />
          {i === fields.length - 1 ? (
            <ActionIcon onClick={onAppend} variant="transparent">
              <IconPlus />
            </ActionIcon>
          ) : (
            <ActionIcon
              onClick={() => onRemove(i)}
              variant="transparent"
              color="red"
            >
              <IconTrash />
            </ActionIcon>
          )}
        </Flex>
      ))}
    </FormSectionWrapper>
  );
};

export default AttachProductSection;
