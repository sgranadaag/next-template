import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";

import { withBaseClass } from "@common/hocs/withBaseClass.hoc";
import type { StyledProps } from "@shared/common/hocs/withBaseClass.types";

const Bare = (props: StyledProps): ReactElement => <span data-testid="bare" {...props} />;

describe("withBaseClass", () => {
  it("applies the base class when the caller passes none", () => {
    const Styled = withBaseClass(Bare, "base");

    render(<Styled />);

    expect(screen.getByTestId("bare")).toHaveAttribute("class", "base");
  });

  it("merges the caller's className after the base class", () => {
    const Styled = withBaseClass(Bare, "base");

    render(<Styled className="extra" />);

    expect(screen.getByTestId("bare")).toHaveAttribute("class", "base extra");
  });

  it("names the wrapper after its base class", () => {
    expect(withBaseClass(Bare, "base").displayName).toBe("withBaseClass(base)");
  });
});
