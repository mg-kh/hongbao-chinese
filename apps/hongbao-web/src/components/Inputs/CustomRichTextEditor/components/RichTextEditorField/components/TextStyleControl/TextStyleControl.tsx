import { Select } from "@mantine/core";
import { RichTextEditorCommand } from "@/components/Inputs/CustomRichTextEditor/types/richTextEditor.type";
import useContainer from "@/components/Inputs/CustomRichTextEditor/components/RichTextEditorField/components/TextStyleControl/useContainer";

interface Props {
  enabledCommands: RichTextEditorCommand[];
}

/** Text / Title / Subtitle / Heading 1-3 picker for the current block. */
const TextStyleControl: React.FC<Props> = ({ enabledCommands }) => {
  const { data, value, handleChange } = useContainer(enabledCommands);

  return (
    <Select
      aria-label="Text style"
      size="xs"
      w={120}
      data={data}
      value={value}
      onChange={handleChange}
      allowDeselect={false}
      comboboxProps={{ withinPortal: false }}
    />
  );
};

export default TextStyleControl;
