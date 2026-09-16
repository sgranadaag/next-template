/**
 * Joins CSS class names into a single `class` attribute value, dropping
 * falsy entries so conditional classes can be written inline.
 * @param classes - Class name fragments, in the order they should appear. `false`, `null` and `undefined` entries (e.g. from `condition && "className"`) are skipped.
 * @returns The non-empty class names joined by a single space; an empty string when none is truthy.
 */
export function joinClassNames(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Turns a free-text value into a string usable as a BEM modifier.
 * @param value - Any text, e.g. a status or a type as it arrives from a payload.
 * @returns `value` lowercased, with every run of characters other than letters and digits collapsed into one hyphen and no hyphen at either end; an empty string when nothing is left.
 */
export function toModifier(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
