/**
 * Named palette shared by text color and highlight. Only the *name* is saved
 * in the HTML (`data-text-color` / `data-color`); globals.css maps each name
 * to a light- and dark-mode shade, so saved content stays readable in both.
 */
export const EDITOR_COLORS = [
  { value: "yellow", label: "Yellow" },
  { value: "orange", label: "Orange" },
  { value: "red", label: "Red" },
  { value: "pink", label: "Pink" },
  { value: "purple", label: "Purple" },
  { value: "blue", label: "Blue" },
  { value: "green", label: "Green" },
] as const;

export type EditorColor = (typeof EDITOR_COLORS)[number]["value"];

const COLOR_NAMES: readonly string[] = EDITOR_COLORS.map((c) => c.value);

export const isEditorColor = (value: unknown): value is EditorColor =>
  typeof value === "string" && COLOR_NAMES.includes(value);
