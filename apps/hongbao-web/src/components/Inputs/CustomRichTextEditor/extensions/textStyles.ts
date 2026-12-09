import {
  SubtitlesIcon,
  TextAaIcon,
  TextHOneIcon,
  TextHThreeIcon,
  TextHTwoIcon,
} from "@phosphor-icons/react";
import type { ChainedCommands, Editor } from "@tiptap/core";
import { RichTextEditorCommand } from "@/components/Inputs/CustomRichTextEditor/types/richTextEditor.type";

export interface TextStyle {
  /** Toolbar command that enables this style. */
  command: RichTextEditorCommand;
  label: string;
  description: string;
  icon: React.ComponentType<{ size?: number }>;
  keywords: string[];
  isActive: (editor: Editor) => boolean;
  /** Turns the current block into this style. */
  apply: (chain: ChainedCommands) => ChainedCommands;
}

/**
 * Block text styles, shared by the toolbar's style picker and the "/" menu
 * so both always offer the same set in the same order.
 */
export const TEXT_STYLES: TextStyle[] = [
  {
    command: "title",
    label: "Title",
    description: "Large display title",
    icon: TextAaIcon,
    keywords: ["title", "display"],
    isActive: (editor) => editor.isActive("title"),
    apply: (chain) => chain.setTitle(),
  },
  {
    command: "subtitle",
    label: "Subtitle",
    description: "Muted lead line under a title",
    icon: SubtitlesIcon,
    keywords: ["subtitle", "lead", "subheading"],
    isActive: (editor) => editor.isActive("subtitle"),
    apply: (chain) => chain.setSubtitle(),
  },
  {
    command: "heading1",
    label: "Heading 1",
    description: "Big section heading",
    icon: TextHOneIcon,
    keywords: ["h1", "heading", "section"],
    isActive: (editor) => editor.isActive("heading", { level: 1 }),
    apply: (chain) => chain.setHeading({ level: 1 }),
  },
  {
    command: "heading2",
    label: "Heading 2",
    description: "Medium section heading",
    icon: TextHTwoIcon,
    keywords: ["h2", "heading", "subsection"],
    isActive: (editor) => editor.isActive("heading", { level: 2 }),
    apply: (chain) => chain.setHeading({ level: 2 }),
  },
  {
    command: "heading3",
    label: "Heading 3",
    description: "Small section heading",
    icon: TextHThreeIcon,
    keywords: ["h3", "heading"],
    isActive: (editor) => editor.isActive("heading", { level: 3 }),
    apply: (chain) => chain.setHeading({ level: 3 }),
  },
];

export const TEXT_STYLE_COMMANDS = TEXT_STYLES.map((style) => style.command);
