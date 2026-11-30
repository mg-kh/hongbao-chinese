import { mergeAttributes, Node } from "@tiptap/core";
import { Fragment, type Node as ProseMirrorNode } from "@tiptap/pm/model";
import { type EditorState, Selection } from "@tiptap/pm/state";

export const MIN_COLUMNS = 2;
export const MAX_COLUMNS = 4;

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    columns: {
      /** Wraps the selected blocks in an N-column layout, or changes the
       * column count of the layout the cursor is already in. */
      setColumns: (count: number) => ReturnType;
      /** Unwraps the current column layout back into plain stacked blocks. */
      unsetColumns: () => ReturnType;
    };
  }
}

const clampCount = (count: number) =>
  Math.min(MAX_COLUMNS, Math.max(MIN_COLUMNS, Math.round(count)));

/** Nearest `columns` ancestor of the selection start, if any. */
export const findParentColumns = (state: EditorState) => {
  const { $from } = state.selection;
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth);
    if (node.type.name === "columns") {
      return { node, depth, pos: $from.before(depth) };
    }
  }
  return null;
};

const isEmptyColumn = (column: ProseMirrorNode) =>
  column.childCount === 1 &&
  column.firstChild?.type.name === "paragraph" &&
  column.firstChild.content.size === 0;

/**
 * Single column inside a `columns` layout. `isolating` keeps Backspace /
 * Delete at a column edge from merging content across columns or out of the
 * layout, which would otherwise silently break the grid.
 */
export const Column = Node.create({
  name: "column",
  content: "block+",
  isolating: true,
  selectable: false,

  parseHTML() {
    return [{ tag: 'div[data-type="column"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "column" }), 0];
  },
});

/**
 * Side-by-side column layout. Stored as plain divs with data attributes and
 * laid out purely via CSS (see globals.css), so the saved HTML renders the
 * same in RichTextContent with no extra JS.
 */
export const Columns = Node.create({
  name: "columns",
  group: "block",
  content: "column+",
  defining: true,
  isolating: true,

  addAttributes() {
    return {
      count: {
        default: MIN_COLUMNS,
        parseHTML: (element) =>
          clampCount(Number(element.getAttribute("data-cols")) || MIN_COLUMNS),
        renderHTML: (attributes) => ({ "data-cols": attributes.count }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="columns"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "columns" }), 0];
  },

  addCommands() {
    return {
      setColumns:
        (rawCount) =>
        ({ state, tr, dispatch }) => {
          const count = clampCount(rawCount);
          const { schema } = state;
          const columnType = schema.nodes.column;
          const columnsType = schema.nodes.columns;
          const emptyColumn = () => columnType.create(null, schema.nodes.paragraph.create());

          const existing = findParentColumns(state);

          // Already inside a layout: change its column count in place.
          if (existing) {
            const children: ProseMirrorNode[] = [];
            existing.node.forEach((child) => children.push(child));
            if (children.length === count) return false;

            let next: ProseMirrorNode[];
            if (count > children.length) {
              next = [
                ...children,
                ...Array.from({ length: count - children.length }, emptyColumn),
              ];
            } else {
              // Removed columns' content is appended to the last kept column
              // rather than discarded.
              const kept = children.slice(0, count);
              const merged = children
                .slice(count)
                .filter((column) => !isEmptyColumn(column))
                .reduce((acc, column) => acc.append(column.content), Fragment.empty);
              const last = kept[count - 1];
              kept[count - 1] = isEmptyColumn(last) && merged.size
                ? columnType.create(null, merged)
                : columnType.create(null, last.content.append(merged));
              next = kept;
            }

            if (dispatch) {
              const replacement = columnsType.create({ count }, next);
              tr.replaceWith(existing.pos, existing.pos + existing.node.nodeSize, replacement);
              tr.setSelection(Selection.near(tr.doc.resolve(Math.min(
                state.selection.from,
                existing.pos + replacement.nodeSize - 1,
              ))));
            }
            return true;
          }

          // Not in a layout: move the selected top-level blocks into the
          // first column and add empty columns after it.
          const { $from, $to, from, to } = state.selection;
          const start = $from.depth > 0 ? $from.before(1) : from;
          const end = $to.depth > 0 ? $to.after(1) : to;
          const selected = state.doc.slice(start, end).content;

          let firstColumn: ProseMirrorNode;
          try {
            firstColumn = columnType.createChecked(
              null,
              selected.size ? selected : schema.nodes.paragraph.create(),
            );
          } catch {
            return false;
          }

          if (dispatch) {
            const layout = columnsType.create({ count }, [
              firstColumn,
              ...Array.from({ length: count - 1 }, emptyColumn),
            ]);
            tr.replaceWith(start, end, layout);
            // start + 1 = inside columns, + 2 = inside the first column.
            tr.setSelection(Selection.near(tr.doc.resolve(start + 2)));
          }
          return true;
        },

      unsetColumns:
        () =>
        ({ state, tr, dispatch }) => {
          const existing = findParentColumns(state);
          if (!existing) return false;

          let content = Fragment.empty;
          existing.node.forEach((column) => {
            if (!isEmptyColumn(column)) content = content.append(column.content);
          });
          if (!content.size) content = Fragment.from(state.schema.nodes.paragraph.create());

          if (dispatch) {
            tr.replaceWith(existing.pos, existing.pos + existing.node.nodeSize, content);
            tr.setSelection(Selection.near(tr.doc.resolve(existing.pos + 1)));
          }
          return true;
        },
    };
  },
});
