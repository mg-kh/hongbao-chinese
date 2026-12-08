import { EDITOR_COLORS } from "@/components/Inputs/CustomRichTextEditor/extensions/editorColors";
import { Button, ColorSwatch, Popover, Tooltip } from "@mantine/core";
import { RichTextEditor } from "@mantine/tiptap";
import { CheckIcon, HighlighterIcon } from "@phosphor-icons/react";
import { memo } from "react";
import useContainer from "@/components/Inputs/CustomRichTextEditor/components/RichTextEditorField/components/HighlightControl/useContainer";

const HighlightControl: React.FC = () => {
  const { opened, toggle, close, activeColor, applyColor, removeHighlight } =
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
          aria-label="Highlight color"
          title="Highlight color"
        >
          <HighlighterIcon size={16} />
        </RichTextEditor.Control>
      </Popover.Target>
      <Popover.Dropdown className="p-2">
        <div className="grid grid-cols-7 gap-1.5">
          {EDITOR_COLORS.map(({ value, label }) => (
            <Tooltip key={value} label={label} withinPortal={false}>
              <ColorSwatch
                component="button"
                type="button"
                aria-label={`${label} highlight`}
                // Same theme-aware variable the mark uses, so the swatch
                // previews exactly what the text will look like.
                color={`var(--rte-highlight-${value})`}
                size={24}
                radius="sm"
                withShadow={false}
                className="cursor-pointer border border-(--mantine-color-default-border) text-(--hb-text)"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => applyColor(value)}
              >
                {activeColor === value && <CheckIcon size={12} weight="bold" />}
              </ColorSwatch>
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
          onClick={removeHighlight}
        >
          Remove highlight
        </Button>
      </Popover.Dropdown>
    </Popover>
  );
};

export default memo(HighlightControl);
