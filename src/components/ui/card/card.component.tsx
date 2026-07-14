import type { ReactElement } from "react";

import type { CardProps } from "@shared/components/ui/card.types";

const Card = ({ className, ...props }: CardProps): ReactElement => {
  return <div className={["card", className].filter(Boolean).join(" ")} {...props} />;
};

export { Card };
