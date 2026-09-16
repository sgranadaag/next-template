import { render, screen, within } from "@testing-library/react";

import { Header } from "@common/layout/header.component";
import { NAVIGATION_SCHEMA_MOCK } from "@mocks/common/navigationSchema.mock";

jest.mock("@schemas/navigation.schema", () => ({
  NAVIGATION_SCHEMA: jest.requireActual("@mocks/common/navigationSchema.mock").NAVIGATION_SCHEMA_MOCK,
}));

describe("Header", () => {
  it("links the brand to its declared route", () => {
    render(<Header />);

    expect(screen.getByRole("link", { name: NAVIGATION_SCHEMA_MOCK.brand.label })).toHaveAttribute(
      "href",
      NAVIGATION_SCHEMA_MOCK.brand.href
    );
  });

  it.each(NAVIGATION_SCHEMA_MOCK.links)("renders the $label navigation link", ({ label, href }) => {
    render(<Header />);

    const navigation = screen.getByRole("navigation");

    expect(within(navigation).getByRole("link", { name: label })).toHaveAttribute("href", href);
  });
});
