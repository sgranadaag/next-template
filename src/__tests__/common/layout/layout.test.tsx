import { render, screen } from "@testing-library/react";

import { Layout } from "@common/layout/layout.component";

jest.mock("next/navigation", () => ({ usePathname: () => "/" }));

describe("Layout", () => {
  beforeEach(() => {
    window.scrollTo = jest.fn();
  });

  it("frames the page content between the header and the footer", () => {
    render(
      <Layout>
        <p>page content</p>
      </Layout>
    );

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("page content");
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("scrolls to the top when the page is mounted", () => {
    render(
      <Layout>
        <p>page content</p>
      </Layout>
    );

    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
