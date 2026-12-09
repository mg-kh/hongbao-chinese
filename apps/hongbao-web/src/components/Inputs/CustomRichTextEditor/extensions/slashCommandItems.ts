import EditorAlignCenterIcon from "@/components/icons/EditorAlignCenterIcon";
import EditorAlignLeftIcon from "@/components/icons/EditorAlignLeftIcon";
import EditorAlignRightIcon from "@/components/icons/EditorAlignRightIcon";
import EditorBlockquoteIcon from "@/components/icons/EditorBlockquoteIcon";
import EditorBulletListIcon from "@/components/icons/EditorBulletListIcon";
import EditorDividerIcon from "@/components/icons/EditorDividerIcon";
import EditorOrderedListIcon from "@/components/icons/EditorOrderedListIcon";
import {
  ColumnsIcon,
  FilePdfIcon,
  ImageIcon,
  MegaphoneSimpleIcon,
  MusicNotesIcon,
  TextTIcon,
} from "@phosphor-icons/react";
import type { Editor, Range } from "@tiptap/core";
import { TEXT_STYLES } from "@/components/Inputs/CustomRichTextEditor/extensions/textStyles";
import { RichTextEditorCommand } from "@/components/Inputs/CustomRichTextEditor/types/richTextEditor.type";

export interface SlashCommandItem {
  title: string;
  description: string;
  group: string;
  // Same glyphs as the matching toolbar controls.
  icon: React.ComponentType<{ size?: number }>;
  keywords: string[];
  /** Hidden unless this toolbar command is enabled for the editor. */
  requires?: RichTextEditorCommand;
  run: (editor: Editor, range: Range) => void;
}

// Every item first deletes the "/query" text the user typed.
const chain = (editor: Editor, range: Range) =>
  editor.chain().focus().deleteRange(range);

export const SLASH_COMMAND_ITEMS: SlashCommandItem[] = [
  {
    title: "Text",
    description: "Plain paragraph",
    group: "Basic blocks",
    icon: TextTIcon,
    keywords: ["paragraph", "plain", "p"],
    run: (editor, range) => chain(editor, range).setParagraph().run(),
  },
  ...TEXT_STYLES.map(
    (style): SlashCommandItem => ({
      title: style.label,
      description: style.description,
      group: "Basic blocks",
      icon: style.icon,
      keywords: style.keywords,
      requires: style.command,
      run: (editor, range) => style.apply(chain(editor, range)).run(),
    }),
  ),
  {
    title: "Bulleted list",
    description: "Simple bulleted list",
    group: "Basic blocks",
    icon: EditorBulletListIcon,
    keywords: ["unordered", "ul", "bullet", "-"],
    requires: "bulletList",
    run: (editor, range) => chain(editor, range).toggleBulletList().run(),
  },
  {
    title: "Numbered list",
    description: "List with numbering",
    group: "Basic blocks",
    icon: EditorOrderedListIcon,
    keywords: ["ordered", "ol", "number", "1."],
    requires: "orderedList",
    run: (editor, range) => chain(editor, range).toggleOrderedList().run(),
  },
  {
    title: "Quote",
    description: "Capture a quote",
    group: "Basic blocks",
    icon: EditorBlockquoteIcon,
    keywords: ["blockquote", "citation"],
    requires: "blockquote",
    run: (editor, range) => chain(editor, range).toggleBlockquote().run(),
  },
  {
    title: "Divider",
    description: "Visually divide blocks",
    group: "Basic blocks",
    icon: EditorDividerIcon,
    keywords: ["hr", "horizontal", "rule", "line", "separator"],
    requires: "horizontalRule",
    run: (editor, range) => chain(editor, range).setHorizontalRule().run(),
  },
  {
    title: "2 columns",
    description: "Split content into two columns",
    group: "Layout",
    icon: ColumnsIcon,
    keywords: ["columns", "layout", "grid", "split"],
    requires: "columns",
    run: (editor, range) => chain(editor, range).setColumns(2).run(),
  },
  {
    title: "3 columns",
    description: "Split content into three columns",
    group: "Layout",
    icon: ColumnsIcon,
    keywords: ["columns", "layout", "grid", "split"],
    requires: "columns",
    run: (editor, range) => chain(editor, range).setColumns(3).run(),
  },
  {
    title: "4 columns",
    description: "Split content into four columns",
    group: "Layout",
    icon: ColumnsIcon,
    keywords: ["columns", "layout", "grid", "split"],
    requires: "columns",
    run: (editor, range) => chain(editor, range).setColumns(4).run(),
  },
  {
    title: "Align left",
    description: "Align text to the left",
    group: "Layout",
    icon: EditorAlignLeftIcon,
    keywords: ["align", "left"],
    requires: "alignLeft",
    run: (editor, range) => chain(editor, range).setTextAlign("left").run(),
  },
  {
    title: "Align center",
    description: "Center text",
    group: "Layout",
    icon: EditorAlignCenterIcon,
    keywords: ["align", "center", "middle"],
    requires: "alignCenter",
    run: (editor, range) => chain(editor, range).setTextAlign("center").run(),
  },
  {
    title: "Align right",
    description: "Align text to the right",
    group: "Layout",
    icon: EditorAlignRightIcon,
    keywords: ["align", "right"],
    requires: "alignRight",
    run: (editor, range) => chain(editor, range).setTextAlign("right").run(),
  },
  {
    title: "Image",
    description: "Upload an image",
    group: "Media",
    icon: ImageIcon,
    keywords: ["picture", "photo", "img"],
    requires: "image",
    run: (editor, range) =>
      chain(editor, range).insertImagePlaceholder().run(),
  },
  {
    title: "Audio",
    description: "Upload an audio file",
    group: "Media",
    icon: MusicNotesIcon,
    keywords: ["sound", "music", "mp3", "voice"],
    requires: "audio",
    run: (editor, range) =>
      chain(editor, range).insertAudioPlaceholder().run(),
  },
  {
    title: "PDF",
    description: "Attach a PDF document",
    group: "Media",
    icon: FilePdfIcon,
    keywords: ["file", "document", "attachment"],
    requires: "pdf",
    run: (editor, range) => chain(editor, range).insertPdfPlaceholder().run(),
  },
  {
    title: "Advertisement",
    description: "Google AdSense slot",
    group: "Media",
    icon: MegaphoneSimpleIcon,
    keywords: ["ad", "ads", "adsense", "banner"],
    requires: "advertisement",
    run: (editor, range) => chain(editor, range).insertAdvertisement().run(),
  },
];
