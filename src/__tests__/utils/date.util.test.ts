import { formatDate } from "@utils/date.util";

describe("formatDate", () => {
  it("formats an ISO date into a short human-readable form", () => {
    expect(formatDate("2026-01-15T00:00:00.000Z")).toBe("Jan 15, 2026");
  });

  it("returns the original value when it cannot be parsed", () => {
    expect(formatDate("not-a-date")).toBe("not-a-date");
  });
});
