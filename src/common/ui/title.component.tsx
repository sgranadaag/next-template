import type { ReactElement } from "react";
import type { TitleProps } from "@shared/common/ui/title.types";
import { joinClassNames } from "@utils/dom.util";

const Title = ({ className, ...props }: TitleProps): ReactElement => {
  return <h1 className={joinClassNames("title", className)} {...props} />;
};

export { Title };
