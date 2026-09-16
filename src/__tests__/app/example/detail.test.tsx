import { render, screen } from "@testing-library/react";

import { Detail } from "@app/example/[character]/_components/detail.component";
import { CHARACTER_MOCK } from "@mocks/app/character.mock";

describe("Detail", () => {
  it("names the character in the heading and its avatar", () => {
    render(<Detail character={CHARACTER_MOCK} />);

    expect(screen.getByRole("heading", { level: 1, name: CHARACTER_MOCK.name })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: CHARACTER_MOCK.name })).toBeInTheDocument();
  });

  it("lists the species, status and gender together", () => {
    render(<Detail character={CHARACTER_MOCK} />);

    expect(screen.getByText("Human · Alive · Male")).toBeInTheDocument();
  });

  it("shows where the character comes from and where it is now", () => {
    render(<Detail character={CHARACTER_MOCK} />);

    expect(screen.getByText("Origin: Earth (C-137)")).toBeInTheDocument();
    expect(screen.getByText("Last known location: Citadel of Ricks")).toBeInTheDocument();
  });
});
