import { parseRichText } from "@utils/common/richText.util";

describe("parseRichText", () => {
  it("returns a single text segment when there is no mark", () => {
    expect(parseRichText("No marks here.")).toEqual([{ type: "text", value: "No marks here." }]);
  });

  it("splits a bare URL into its own link segment", () => {
    expect(parseRichText("Visit https://example.com for more.")).toEqual([
      { type: "text", value: "Visit " },
      { type: "link", value: "https://example.com", label: "https://example.com" },
      { type: "text", value: " for more." },
    ]);
  });

  it("gives a labelled link the label the text names", () => {
    expect(parseRichText("Read [the docs](https://example.com/docs).")).toEqual([
      { type: "text", value: "Read " },
      { type: "link", value: "https://example.com/docs", label: "the docs" },
      { type: "text", value: "." },
    ]);
  });

  it("marks a wrapped run as bold and leaves the rest as text", () => {
    expect(parseRichText("Appears in **51** episodes")).toEqual([
      { type: "text", value: "Appears in " },
      { type: "bold", value: "51" },
      { type: "text", value: " episodes" },
    ]);
  });

  it("turns a newline into a break between the lines", () => {
    expect(parseRichText("first\nsecond")).toEqual([
      { type: "text", value: "first" },
      { type: "break" },
      { type: "text", value: "second" },
    ]);
  });

  it("leaves brackets that are not a link alone", () => {
    expect(parseRichText("An [aside] of sorts.")).toEqual([{ type: "text", value: "An [aside] of sorts." }]);
  });
});
