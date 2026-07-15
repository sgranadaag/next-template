import { render, screen } from "@testing-library/react";

import { Spinner } from "@components/ui/spinner/spinner.component";

describe("Spinner", () => {
  it("renders a status role to announce the loading state", () => {
    render(<Spinner />);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("merges a custom className with the base spinner class", () => {
    render(<Spinner className="example__spinner" />);
    expect(screen.getByRole("status")).toHaveClass("spinner", "example__spinner");
  });
});
