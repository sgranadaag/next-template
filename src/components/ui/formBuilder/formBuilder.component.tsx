import type { FormEvent } from "react";

import { Button } from "@components/ui/button/button.component";
import { Form } from "@components/ui/form/form.component";

import { resolveFieldComponent } from "./field.factory";
import type { FieldConfig, FormErrors, FormValues } from "./field.types";

interface FormBuilderProps {
  fields: FieldConfig[];
  values: FormValues;
  errors: FormErrors;
  onChange: (name: string, value: string) => void;
  onSubmit: (event: FormEvent) => void;
  submitLabel?: string;
  isSubmitting?: boolean;
}

export function FormBuilder({
  fields,
  values,
  errors,
  onChange,
  onSubmit,
  submitLabel = "Save",
  isSubmitting = false,
}: FormBuilderProps) {
  return (
    <Form onSubmit={onSubmit}>
      {fields.map((field) => {
        const FieldComponent = resolveFieldComponent(field.type);
        return (
          <FieldComponent
            key={field.name}
            field={field}
            value={values[field.name] ?? ""}
            error={errors[field.name]}
            onChange={onChange}
          />
        );
      })}
      <Button type="submit" disabled={isSubmitting} fullWidth>
        {isSubmitting ? "Saving..." : submitLabel}
      </Button>
    </Form>
  );
}
