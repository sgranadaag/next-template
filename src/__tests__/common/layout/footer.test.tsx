import { render, screen } from "@testing-library/react";

import { Footer } from "@common/layout/footer.component";

describe("Footer", () => {
  it("renders its note inside a contentinfo landmark", () => {
    render(<Footer />);

    expect(screen.getByRole("contentinfo")).toHaveTextContent("next-core");
  });
});
