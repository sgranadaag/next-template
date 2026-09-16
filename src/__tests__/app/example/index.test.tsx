import { render, screen } from "@testing-library/react";

import { Intro } from "@app/example/_components/intro.component";
import { EXAMPLE_SCHEMA_MOCK } from "@mocks/app/exampleSchema.mock";

describe("Intro", () => {
  it("renders the schema's title as the page heading", () => {
    render(<Intro schema={EXAMPLE_SCHEMA_MOCK} />);

    expect(screen.getByRole("heading", { level: 1, name: EXAMPLE_SCHEMA_MOCK.title })).toBeInTheDocument();
    expect(screen.getByText(EXAMPLE_SCHEMA_MOCK.description)).toBeInTheDocument();
  });

  it("renders one item per highlight the schema declares", () => {
    render(<Intro schema={EXAMPLE_SCHEMA_MOCK} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(EXAMPLE_SCHEMA_MOCK.highlights.length);
    expect(screen.getByRole("heading", { level: 2, name: "First" })).toBeInTheDocument();
    expect(screen.getByText("Second description")).toBeInTheDocument();
  });

  it("carries the base class its HOC applies, plus the caller's", () => {
    const { container } = render(<Intro schema={EXAMPLE_SCHEMA_MOCK} className="example__intro" />);

    expect(container.querySelector("section")).toHaveClass("intro", "example__intro");
  });
});
