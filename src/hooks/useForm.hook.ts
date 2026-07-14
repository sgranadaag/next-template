"use client";

import { useCallback, useState } from "react";
import type { FormEvent } from "react";

import type { FieldConfig, FormErrors, FormValues } from "@components/ui/formBuilder/field.types";

function buildInitialValues(fields: FieldConfig[], initial?: FormValues): FormValues {
  return fields.reduce<FormValues>((acc, field) => {
    acc[field.name] = initial?.[field.name] ?? "";
    return acc;
  }, {});
}

export function useForm(fields: FieldConfig[], initialValues?: FormValues) {
  const [values, setValues] = useState<FormValues>(() => buildInitialValues(fields, initialValues));
  const [errors, setErrors] = useState<FormErrors>({});

  const handleChange = useCallback((name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }, []);

  const validate = useCallback((): boolean => {
    const nextErrors: FormErrors = {};

    for (const field of fields) {
      const value = values[field.name] ?? "";

      if (field.required && !value.trim()) {
        nextErrors[field.name] = `${field.label} is required`;
        continue;
      }

      const customError = field.validate?.(value);
      if (customError) {
        nextErrors[field.name] = customError;
      }
    }

    setErrors(nextErrors);
    return Object.values(nextErrors).every((error) => !error);
  }, [fields, values]);

  const handleSubmit = useCallback(
    (onSubmit: (values: FormValues) => void) => (event: FormEvent) => {
      event.preventDefault();
      if (validate()) {
        onSubmit(values);
      }
    },
    [validate, values],
  );

  return { values, errors, handleChange, handleSubmit, validate };
}
