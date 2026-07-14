import type { ReactElement } from "react";
import type { TitleProps } from "@shared/components/ui/title.types";
import { joinClassNames } from "@utils/classNames.util";

const Title = ({ className, ...props }: TitleProps): ReactElement => {
  return <h1 className={joinClassNames("title", className)} {...props} />;
};

export { Title };
