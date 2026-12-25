import { mergeAttributes, Node } from "@tiptap/core";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    subtitle: {
      setSubtitle: () => ReturnType;
    };
  }
}

/**
 * Muted lead line that usually follows a Title. Saved as
 * `<p data-type="subtitle">`, so it stays a paragraph for screen readers and
 * search engines.
 */
const Subtitle = Node.create({
  name: "subtitle",
  group: "block",
  content: "inline*",
  defining: true,

  parseHTML() {
    // Above Paragraph's default priority (50).
    return [{ tag: 'p[data-type="subtitle"]', priority: 60 }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["p", mergeAttributes(HTMLAttributes, { "data-type": "subtitle" }), 0];
  },

  addCommands() {
    return {
      setSubtitle:
        () =>
        ({ commands }) =>
          commands.setNode(this.name),
    };
  },
});

export default Subtitle;
