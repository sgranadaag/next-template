import type { TextSegment } from "@shared/common/ui/richText.types";

const LABELLED_LINK = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

const BOLD = /\*\*([^*]+)\*\*/g;

const BARE_URL = /(https?:\/\/[^\s]+)/g;

const isUrl = (candidate: string): boolean => /^https?:\/\/\S+$/.test(candidate);

const boldSegments = (text: string): TextSegment[] => {
  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const match of text.matchAll(BOLD)) {
    const [whole, value] = match;
    const before = text.slice(cursor, match.index);

    if (before) segments.push({ type: "text", value: before });

    segments.push({ type: "bold", value });
    cursor = (match.index ?? 0) + whole.length;
  }

  const rest = text.slice(cursor);

  if (rest) segments.push({ type: "text", value: rest });

  return segments;
};

const urlSegments = (text: string): TextSegment[] =>
  text
    .split(BARE_URL)
    .filter((part) => part.length > 0)
    .flatMap((part) =>
      isUrl(part) ? [{ type: "link" as const, value: part, label: part }] : boldSegments(part)
    );

const plainSegments = (text: string): TextSegment[] =>
  text
    .split("\n")
    .flatMap((line, index) =>
      index === 0 ? urlSegments(line) : [{ type: "break" as const }, ...urlSegments(line)]
    );

/**
 * Splits free text into an ordered list of segments, so whoever renders it
 * can give each one its own element without reaching for
 * `dangerouslySetInnerHTML`. This is what lets a schema stay data: it writes
 * a marked string and a component translates it into markup.
 *
 * Recognises four marks: a bare URL, rendered with the URL as its label;
 * `[label](url)`, which gives the link its own text; `**bold**`, which marks
 * a run to render in bold; and a newline, which breaks the text into two
 * lines.
 * @param text - Any text carrying zero or more of those marks.
 * @returns The segments in the text's original order; a single `"text"` segment when the text carries no mark.
 */
export const parseRichText = (text: string): TextSegment[] => {
  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const match of text.matchAll(LABELLED_LINK)) {
    const [whole, label, url] = match;

    segments.push(...plainSegments(text.slice(cursor, match.index)));
    segments.push({ type: "link", value: url, label });
    cursor = (match.index ?? 0) + whole.length;
  }

  segments.push(...plainSegments(text.slice(cursor)));

  return segments;
};
