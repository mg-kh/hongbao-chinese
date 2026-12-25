import { MAX_COLUMNS, MIN_COLUMNS } from "@/components/Inputs/CustomRichTextEditor/extensions/Columns";
import { Menu } from "@mantine/core";
import { RichTextEditor } from "@mantine/tiptap";
import { ColumnsIcon, RowsIcon } from "@phosphor-icons/react";
import { memo } from "react";
import useContainer from "@/components/Inputs/CustomRichTextEditor/components/RichTextEditorField/components/ColumnsControl/useContainer";

const COLUMN_OPTIONS = Array.from(
  { length: MAX_COLUMNS - MIN_COLUMNS + 1 },
  (_, index) => MIN_COLUMNS + index,
);

const ColumnsControl: React.FC = () => {
  const { activeCount, setColumns, unsetColumns } = useContainer();

  return (
    <Menu position="bottom-start" shadow="md" withinPortal={false}>
      <Menu.Target>
        <RichTextEditor.Control
          active={activeCount !== null}
          aria-label="Column layout"
          title="Column layout"
        >
          <ColumnsIcon size={16} />
        </RichTextEditor.Control>
      </Menu.Target>
      <Menu.Dropdown>
        {COLUMN_OPTIONS.map((count) => (
          <Menu.Item
            key={count}
            leftSection={<ColumnsIcon size={14} />}
            disabled={activeCount === count}
            onClick={() => setColumns(count)}
          >
            {count} columns
          </Menu.Item>
        ))}
        <Menu.Divider />
        <Menu.Item
          leftSection={<RowsIcon size={14} />}
          disabled={activeCount === null}
          onClick={unsetColumns}
        >
          Remove columns
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
};

export default memo(ColumnsControl);
