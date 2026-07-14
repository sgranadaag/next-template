import { Input } from "@components/ui/input/input.component";

import type { FieldConfig } from "../field.types";

interface TextInputFieldProps {
  field: FieldConfig;
  value: string;
  error?: string;
  onChange: (name: string, value: string) => void;
}

export function TextInputField({ field, value, error, onChange }: TextInputFieldProps) {
  return (
    <div className="form-field">
      <label className="form-field__label" htmlFor={field.name}>
        {field.label}
      </label>
      <Input
        id={field.name}
        name={field.name}
        placeholder={field.placeholder}
        required={field.required}
        value={value ?? ""}
        hasError={Boolean(error)}
        onChange={(event) => onChange(field.name, event.target.value)}
      />
      {error && <span className="form-field__error">{error}</span>}
    </div>
  );
}
