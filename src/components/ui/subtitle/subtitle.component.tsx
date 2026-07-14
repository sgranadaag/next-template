import type { HTMLAttributes } from "react";

export function Subtitle({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={["subtitle", className].filter(Boolean).join(" ")} {...props} />;
}
