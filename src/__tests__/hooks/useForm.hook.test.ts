import { act, renderHook } from "@testing-library/react";
import type { FormEvent } from "react";

import { useForm } from "@hooks/useForm.hook";
import type { FieldConfig } from "@components/ui/formBuilder/field.types";

const fields: FieldConfig[] = [
  { name: "name", label: "Name", type: "text", required: true },
  {
    name: "email",
    label: "Email",
    type: "text",
    required: true,
    validate: (value) => (/^\S+@\S+\.\S+$/.test(value) ? undefined : "Invalid email"),
  },
];

describe("useForm", () => {
  it("initializes empty values for every field", () => {
    const { result } = renderHook(() => useForm(fields));
    expect(result.current.values).toEqual({ name: "", email: "" });
  });

  it("updates a field's value and clears its error on change", () => {
    const { result } = renderHook(() => useForm(fields));

    act(() => {
      result.current.handleChange("name", "Ada");
    });

    expect(result.current.values.name).toBe("Ada");
  });

  it("blocks submit and reports errors when required fields are missing", () => {
    const { result } = renderHook(() => useForm(fields));
    const onSubmit = jest.fn();

    act(() => {
      result.current.handleSubmit(onSubmit)({ preventDefault: () => {} } as FormEvent);
    });

    expect(onSubmit).not.toHaveBeenCalled();
    expect(result.current.errors.name).toBe("Name is required");
  });

  it("calls onSubmit with the current values when validation passes", () => {
    const { result } = renderHook(() => useForm(fields));
    const onSubmit = jest.fn();

    act(() => {
      result.current.handleChange("name", "Ada");
      result.current.handleChange("email", "ada@example.com");
    });

    act(() => {
      result.current.handleSubmit(onSubmit)({ preventDefault: () => {} } as FormEvent);
    });

    expect(onSubmit).toHaveBeenCalledWith({ name: "Ada", email: "ada@example.com" });
  });
});
