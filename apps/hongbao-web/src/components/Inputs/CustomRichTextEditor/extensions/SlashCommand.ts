import { Editor, Extension, Range } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import { ReactRenderer } from "@tiptap/react";
import Suggestion, { exitSuggestion } from "@tiptap/suggestion";
import SlashCommandMenu, {
  SlashCommandMenuRef,
} from "@/components/Inputs/CustomRichTextEditor/extensions/components/SlashCommandMenu/SlashCommandMenu";
import {
  SLASH_COMMAND_ITEMS,
  SlashCommandItem,
} from "@/components/Inputs/CustomRichTextEditor/extensions/slashCommandItems";
import {
  ALL_RICH_TEXT_EDITOR_COMMANDS,
  RichTextEditorCommand,
} from "@/components/Inputs/CustomRichTextEditor/types/richTextEditor.type";

declare module "@tiptap/core" {
  interface Storage {
    slashCommand: SlashCommandStorage;
  }
}

interface SlashCommandStorage {
  /** Toolbar commands enabled for this editor - kept in sync by the field. */
  enabledCommands: RichTextEditorCommand[];
}

export const SlashCommandPluginKey = new PluginKey("slashCommand");

/** Limits the "/" menu to blocks whose toolbar command is enabled. */
export const setSlashCommandEnabledCommands = (
  editor: Editor,
  commands: RichTextEditorCommand[],
) => {
  editor.storage.slashCommand.enabledCommands = commands;
};

const matchesQuery = (item: SlashCommandItem, query: string) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [item.title, ...item.keywords].some((word) =>
    word.toLowerCase().includes(q),
  );
};

/**
 * Notion-style "/" menu: typing "/" at the start of a line or after a space
 * opens a filterable list of block formats. Typing narrows the list,
 * arrows/Enter pick an item, Escape (or a space/no matches) closes it.
 */
const SlashCommand = Extension.create<Record<string, never>, SlashCommandStorage>({
  name: "slashCommand",

  addStorage() {
    return { enabledCommands: ALL_RICH_TEXT_EDITOR_COMMANDS };
  },

  addProseMirrorPlugins() {
    const storage = this.storage;

    return [
      Suggestion<SlashCommandItem, SlashCommandItem>({
        editor: this.editor,
        pluginKey: SlashCommandPluginKey,
        char: "/",
        startOfLine: false,
        allow: ({ editor }) => editor.isEditable,
        items: ({ query }) =>
          SLASH_COMMAND_ITEMS.filter(
            (item) =>
              (!item.requires ||
                storage.enabledCommands.includes(item.requires)) &&
              matchesQuery(item, query),
          ),
        command: ({
          editor,
          range,
          props,
        }: {
          editor: Editor;
          range: Range;
          props: SlashCommandItem;
        }) => {
          props.run(editor, range);
        },
        render: () => {
          let component: ReactRenderer<SlashCommandMenuRef> | null = null;
          let unmount: (() => void) | null = null;

          return {
            onStart: (props) => {
              component = new ReactRenderer(SlashCommandMenu, {
                props,
                editor: props.editor,
              });
              component.element.style.zIndex = "1000";
              unmount = props.mount(component.element);
            },
            onUpdate: (props) => {
              component?.updateProps(props);
            },
            onKeyDown: ({ event, view }) => {
              if (event.key === "Escape") {
                exitSuggestion(view, SlashCommandPluginKey);
                return true;
              }
              return component?.ref?.onKeyDown(event) ?? false;
            },
            onExit: () => {
              unmount?.();
              component?.destroy();
              unmount = null;
              component = null;
            },
          };
        },
      }),
    ];
  },
});

export default SlashCommand;
