export type FieldType = "text" | "textarea" | "select";

export interface SelectOption {
  label: string;
  value: string;
}

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  options?: SelectOption[];
  validate?: (value: string) => string | undefined;
}

export type FormValues = Record<string, string>;
export type FormErrors = Record<string, string | undefined>;
