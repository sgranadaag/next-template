import type { ComponentType } from "react";

import { SelectField } from "./fields/selectField.component";
import { TextareaField } from "./fields/textareaField.component";
import { TextInputField } from "./fields/textInputField.component";
import type { FieldConfig, FieldType } from "./field.types";

export interface FieldComponentProps {
  field: FieldConfig;
  value: string;
  error?: string;
  onChange: (name: string, value: string) => void;
}

export const fieldRegistry: Record<FieldType, ComponentType<FieldComponentProps>> = {
  text: TextInputField,
  textarea: TextareaField,
  select: SelectField,
};

export function resolveFieldComponent(type: FieldType) {
  const component = fieldRegistry[type];
  if (!component) {
    throw new Error(`No field component registered for type "${type}"`);
  }
  return component;
}
