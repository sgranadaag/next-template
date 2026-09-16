import type { ComponentType, ReactElement } from "react";

import type { StyledProps } from "@shared/common/hocs/withBaseClass.types";
import { joinClassNames } from "@utils/dom.util";

const withBaseClass = <P extends StyledProps>(
  Component: ComponentType<P>,
  baseClass: string
): ComponentType<P> => {
  const Styled = ({ className, ...props }: P): ReactElement => (
    <Component {...(props as P)} className={joinClassNames(baseClass, className)} />
  );

  Styled.displayName = `withBaseClass(${baseClass})`;

  return Styled;
};

export { withBaseClass };
