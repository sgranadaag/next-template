import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  hasError?: boolean;
};

export function Input({ hasError, className, ...props }: InputProps) {
  const classes = ["input", hasError && "input--error", className].filter(Boolean).join(" ");
  return <input className={classes} {...props} />;
}
