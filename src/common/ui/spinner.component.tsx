import type { ReactElement } from "react";

import type { SpinnerProps } from "@shared/common/ui/spinner.types";
import { joinClassNames } from "@utils/dom.util";

const Spinner = ({ className, ...props }: SpinnerProps): ReactElement => {
  return (
    <div
      className={joinClassNames("spinner", className)}
      role="status"
      aria-label="Loading"
      {...props}
    />
  );
};

export { Spinner };
