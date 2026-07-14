import type { FieldConfig } from "../field.types";

interface SelectFieldProps {
  field: FieldConfig;
  value: string;
  error?: string;
  onChange: (name: string, value: string) => void;
}

export function SelectField({ field, value, error, onChange }: SelectFieldProps) {
  return (
    <div className="form-field">
      <label className="form-field__label" htmlFor={field.name}>
        {field.label}
      </label>
      <select
        id={field.name}
        name={field.name}
        className={["select", error && "select--error"].filter(Boolean).join(" ")}
        required={field.required}
        value={value ?? ""}
        onChange={(event) => onChange(field.name, event.target.value)}
      >
        <option value="" disabled>
          {field.placeholder ?? "Select an option"}
        </option>
        {field.options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className="form-field__error">{error}</span>}
    </div>
  );
}
