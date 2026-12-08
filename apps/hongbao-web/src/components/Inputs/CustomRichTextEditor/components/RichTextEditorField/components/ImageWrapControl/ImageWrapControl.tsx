import ImageWrapInlineIcon from "@/components/icons/ImageWrapInlineIcon";
import ImageWrapLeftIcon from "@/components/icons/ImageWrapLeftIcon";
import ImageWrapRightIcon from "@/components/icons/ImageWrapRightIcon";
import type { ImageWrap } from "@/components/Inputs/CustomRichTextEditor/extensions/ResizableImage";
import { RichTextEditor } from "@mantine/tiptap";
import { memo } from "react";
import useContainer from "@/components/Inputs/CustomRichTextEditor/components/RichTextEditorField/components/ImageWrapControl/useContainer";

const WRAP_OPTIONS: { value: ImageWrap; label: string; Icon: typeof ImageWrapInlineIcon }[] = [
  { value: "none", label: "In line with text", Icon: ImageWrapInlineIcon },
  { value: "left", label: "Wrap text - image left", Icon: ImageWrapLeftIcon },
  { value: "right", label: "Wrap text - image right", Icon: ImageWrapRightIcon },
];

const ImageWrapControl: React.FC = () => {
  const { activeWrap, setWrap } = useContainer();

  if (activeWrap === null) return null;

  return (
    <RichTextEditor.ControlsGroup>
      {WRAP_OPTIONS.map(({ value, label, Icon }) => (
        <RichTextEditor.Control
          key={value}
          active={activeWrap === value}
          onClick={() => setWrap(value)}
          aria-label={label}
          title={label}
        >
          <Icon width={16} height={16} />
        </RichTextEditor.Control>
      ))}
    </RichTextEditor.ControlsGroup>
  );
};

export default memo(ImageWrapControl);
