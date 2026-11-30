export type RichTextEditorCommand =
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "fontSize"
  | "bulletList"
  | "orderedList"
  | "blockquote"
  | "alignLeft"
  | "alignCenter"
  | "alignRight"
  | "link"
  | "image"
  | "audio"
  | "pdf"
  | "advertisement"
  | "ruby"
  | "columns";

export const ALL_RICH_TEXT_EDITOR_COMMANDS: RichTextEditorCommand[] = [
  "bold",
  "italic",
  "underline",
  "strike",
  "fontSize",
  "bulletList",
  "orderedList",
  "blockquote",
  "alignLeft",
  "alignCenter",
  "alignRight",
  "link",
  "image",
  "audio",
  "pdf",
  "advertisement",
  "ruby",
  "columns",
];
