import { joinClassNames, toModifier } from "@utils/dom.util";

describe("joinClassNames", () => {
  const cases: { name: string; classes: Array<string | false | null | undefined>; expected: string }[] = [
    { name: "joins every class with a space", classes: ["btn", "btn--primary"], expected: "btn btn--primary" },
    {
      name: "drops false, null and undefined",
      classes: ["btn", false, null, undefined, "btn--full"],
      expected: "btn btn--full",
    },
    { name: "returns an empty string when nothing is truthy", classes: [false, undefined], expected: "" },
  ];

  it.each(cases)("$name", ({ classes, expected }) => {
    expect(joinClassNames(...classes)).toBe(expected);
  });
});

describe("toModifier", () => {
  const cases: { name: string; value: string; expected: string }[] = [
    { name: "lowercases a single word", value: "Alive", expected: "alive" },
    { name: "joins words with a hyphen", value: "Space station", expected: "space-station" },
    { name: "drops punctuation and collapses separators", value: "Earth (C-137)", expected: "earth-c-137" },
    { name: "trims leading and trailing separators", value: "  unknown!  ", expected: "unknown" },
    { name: "returns an empty string when nothing is left", value: "***", expected: "" },
  ];

  it.each(cases)("$name", ({ value, expected }) => {
    expect(toModifier(value)).toBe(expected);
  });
});
