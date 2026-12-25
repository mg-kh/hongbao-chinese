import { EDITOR_COLORS } from "@/components/Inputs/CustomRichTextEditor/extensions/editorColors";
import { Button, Popover, Tooltip, UnstyledButton } from "@mantine/core";
import { RichTextEditor } from "@mantine/tiptap";
import { TextAUnderlineIcon } from "@phosphor-icons/react";
import { memo } from "react";
import useContainer from "@/components/Inputs/CustomRichTextEditor/components/RichTextEditorField/components/TextColorControl/useContainer";

const TextColorControl: React.FC = () => {
  const { opened, toggle, close, activeColor, applyColor, removeColor } =
    useContainer();

  return (
    <Popover
      opened={opened}
      onChange={(next) => !next && close()}
      position="bottom"
      shadow="md"
      // Rendered inline so opening it doesn't blur/hide the bubble menu.
      withinPortal={false}
      offset={10}
    >
      <Popover.Target>
        <RichTextEditor.Control
          onClick={toggle}
          active={activeColor !== null}
          aria-label="Text color"
          title="Text color"
        >
          <TextAUnderlineIcon
            size={16}
            // Underline bar previews the current color, like Notion/Docs.
            color={activeColor ? `var(--rte-text-${activeColor})` : undefined}
          />
        </RichTextEditor.Control>
      </Popover.Target>
      <Popover.Dropdown className="p-2">
        <div className="grid grid-cols-7 gap-1.5">
          {EDITOR_COLORS.map(({ value, label }) => (
            <Tooltip key={value} label={label} withinPortal={false}>
              <UnstyledButton
                aria-label={`${label} text`}
                className="flex size-6 items-center justify-center rounded-sm border border-(--mantine-color-default-border) text-sm font-semibold"
                // Same theme-aware variable the text uses.
                style={{
                  color: `var(--rte-text-${value})`,
                  outline:
                    activeColor === value
                      ? "2px solid var(--mantine-color-blue-5)"
                      : undefined,
                }}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => applyColor(value)}
              >
                A
              </UnstyledButton>
            </Tooltip>
          ))}
        </div>
        <Button
          variant="subtle"
          color="gray"
          size="compact-xs"
          fullWidth
          mt={8}
          disabled={activeColor === null}
          onMouseDown={(event) => event.preventDefault()}
          onClick={removeColor}
        >
          Default color
        </Button>
      </Popover.Dropdown>
    </Popover>
  );
};

export default memo(TextColorControl);
