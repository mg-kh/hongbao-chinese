import { ActionIcon, Button, Group, Stack, Text, Tooltip } from "@mantine/core";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import { KeyboardEvent } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";
import CustomTextInput from "@/components/Inputs/CustomTextInput/CustomTextInput";
import DropDownInput from "@/components/Inputs/DropDownInput/DropDownInput";
import {
  emptyRow,
  FormField,
  PART_OF_SPEECH_OPTIONS,
} from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/schemas/CreateHanziGridSchema";

/**
 * Inline row editor. Each input is its own Controller, so typing re-renders
 * only that input — nothing here watches values during render.
 */
// Invalid fields just turn red; the message text is not shown.
const HIDE_ERROR_TEXT = { error: { display: "none" } };

const POS_DESCRIPTIONS = Object.fromEntries(
  PART_OF_SPEECH_OPTIONS.map((o) => [o.value, o.description]),
);

const RowsFields = ({ pageIndex }: { pageIndex: number }) => {
  const { control } = useFormContext<FormField>();
  const { fields, remove, append } = useFieldArray({
    name: `pages.${pageIndex}.rows`,
    control,
  });

  const handleAddRow = () => append(emptyRow());

  // Enter on the last pinyin field adds the next row (focus moves to it).
  const handlePinyinKeyDown =
    (j: number) => (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.nativeEvent.isComposing) {
        e.preventDefault();
        if (j === fields.length - 1) handleAddRow();
      }
    };

  return (
    <Stack gap="xs">
      {fields.map((row, j) => (
        <Group key={row.id} gap="xs" align="flex-start" wrap="nowrap">
          <Text size="sm" c="dimmed" w={20} mt={8} ta="right">
            {j + 1}
          </Text>
          <CustomTextInput
            control={control}
            name={`pages.${pageIndex}.rows.${j}.text`}
            aria-label={`Row ${j + 1} Chinese`}
            placeholder="汉字"
            styles={HIDE_ERROR_TEXT}
            w={88}
            lang="zh"
          />
          <CustomTextInput
            control={control}
            name={`pages.${pageIndex}.rows.${j}.phinyin`}
            aria-label={`Row ${j + 1} pinyin`}
            placeholder="hànzì"
            styles={HIDE_ERROR_TEXT}
            className="flex-1"
            onKeyDown={handlePinyinKeyDown(j)}
          />
          <DropDownInput
            control={control}
            name={`pages.${pageIndex}.rows.${j}.pos`}
            data={PART_OF_SPEECH_OPTIONS.map(({ value, label }) => ({
              value,
              label,
            }))}
            renderOption={({ option }) => (
              <Group gap={6} wrap="nowrap">
                <Text size="sm" fw={500}>
                  {option.label}
                </Text>
                <Text size="xs" c="dimmed">
                  {POS_DESCRIPTIONS[option.value]}
                </Text>
              </Group>
            )}
            aria-label={`Row ${j + 1} part of speech`}
            placeholder="Part of speech"
            styles={HIDE_ERROR_TEXT}
            w={140}
            clearable
            allowDeselect
            comboboxProps={{ width: 180, position: "bottom-end" }}
          />
          <Tooltip label="Remove row">
            <ActionIcon
              mt={4}
              color="red"
              variant="subtle"
              onClick={() => remove(j)}
              disabled={fields.length === 1}
              aria-label={`Remove row ${j + 1}`}
            >
              <IconTrash size={16} />
            </ActionIcon>
          </Tooltip>
        </Group>
      ))}
      <Button
        onClick={handleAddRow}
        variant="light"
        size="xs"
        fullWidth
        leftSection={<IconPlus size={16} />}
      >
        Add row
      </Button>
    </Stack>
  );
};

export default RowsFields;
