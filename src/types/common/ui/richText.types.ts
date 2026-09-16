export interface RichTextProps {
  text: string;
  linkClassName?: string;
}

export type TextSegment =
  | { type: "text"; value: string }
  | { type: "bold"; value: string }
  | { type: "break" }
  | { type: "link"; value: string; label: string };
