import { render, screen } from "@testing-library/react";

import { Title } from "@components/ui/title/title.component";

describe("Title", () => {
  it("renders as a level-1 heading with its children", () => {
    render(<Title>Soy el ejemplo</Title>);
    expect(screen.getByRole("heading", { level: 1, name: "Soy el ejemplo" })).toBeInTheDocument();
  });

  it("merges a custom className with the base title class", () => {
    render(<Title className="home-page__title">Prueba</Title>);
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("title", "home-page__title");
  });
});
