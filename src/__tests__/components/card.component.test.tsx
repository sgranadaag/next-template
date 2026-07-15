import { render, screen } from "@testing-library/react";

import { Card } from "@components/ui/card/card.component";

describe("Card", () => {
  it("renders its children inside a card surface", () => {
    render(<Card>content</Card>);
    expect(screen.getByText("content")).toHaveClass("card");
  });

  it("merges a custom className with the base card class", () => {
    render(<Card className="example__card">content</Card>);
    expect(screen.getByText("content")).toHaveClass("card", "example__card");
  });
});
