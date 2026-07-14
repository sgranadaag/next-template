import type { FormHTMLAttributes } from "react";

export function Form({ className, ...props }: FormHTMLAttributes<HTMLFormElement>) {
  return <form className={["form", className].filter(Boolean).join(" ")} {...props} />;
}
