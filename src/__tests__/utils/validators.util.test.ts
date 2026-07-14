import { hasMinLength, isEmail, isRequired } from "@utils/validators.util";

describe("isRequired", () => {
  it("rejects empty or whitespace-only strings", () => {
    expect(isRequired("")).toBe(false);
    expect(isRequired("   ")).toBe(false);
    expect(isRequired("value")).toBe(true);
  });
});

describe("isEmail", () => {
  it("validates basic email shape", () => {
    expect(isEmail("user@example.com")).toBe(true);
    expect(isEmail("not-an-email")).toBe(false);
  });
});

describe("hasMinLength", () => {
  it("checks trimmed length against the minimum", () => {
    expect(hasMinLength("12345678", 8)).toBe(true);
    expect(hasMinLength("short", 8)).toBe(false);
  });
});
