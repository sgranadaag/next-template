import type { HTMLAttributes } from "react";

export function Title({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h1 className={["title", className].filter(Boolean).join(" ")} {...props} />;
}
