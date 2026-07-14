import type { FieldConfig } from "../field.types";

interface TextareaFieldProps {
  field: FieldConfig;
  value: string;
  error?: string;
  onChange: (name: string, value: string) => void;
}

export function TextareaField({ field, value, error, onChange }: TextareaFieldProps) {
  return (
    <div className="form-field">
      <label className="form-field__label" htmlFor={field.name}>
        {field.label}
      </label>
      <textarea
        id={field.name}
        name={field.name}
        className={["textarea", error && "textarea--error"].filter(Boolean).join(" ")}
        placeholder={field.placeholder}
        required={field.required}
        value={value ?? ""}
        onChange={(event) => onChange(field.name, event.target.value)}
      />
      {error && <span className="form-field__error">{error}</span>}
    </div>
  );
}
