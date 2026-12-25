import { mergeAttributes, Node } from "@tiptap/core";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    title: {
      setTitle: () => ReturnType;
    };
  }
}

/**
 * Big display title inside the body (larger than Heading 1). Saved as
 * `<h1 data-type="title">` - the `data-type` keeps it apart from a plain
 * Heading 1 when the HTML is parsed back, and lets rendered pages (blog
 * outline) tell the two apart.
 */
const Title = Node.create({
  name: "title",
  group: "block",
  content: "inline*",
  defining: true,

  parseHTML() {
    // Above Heading's default priority (50) so `<h1 data-type="title">` is
    // never read back as a plain Heading 1.
    return [{ tag: 'h1[data-type="title"]', priority: 60 }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["h1", mergeAttributes(HTMLAttributes, { "data-type": "title" }), 0];
  },

  addCommands() {
    return {
      setTitle:
        () =>
        ({ commands }) =>
          commands.setNode(this.name),
    };
  },
});

export default Title;
