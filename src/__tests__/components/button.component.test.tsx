import { render, screen } from "@testing-library/react";

import { Button } from "@components/ui/button/button.component";

describe("Button", () => {
  it("renders its children as a button element", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument();
  });

  it("applies the variant and size classes", () => {
    render(
      <Button variant="ghost" size="sm">
        Go
      </Button>,
    );

    expect(screen.getByRole("button", { name: "Go" })).toHaveClass("btn", "btn--ghost", "btn--sm");
  });
});
