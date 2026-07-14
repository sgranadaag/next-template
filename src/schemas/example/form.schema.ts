import type { FieldConfig } from "@components/ui/formBuilder/field.types";

export const exampleFormFields: FieldConfig[] = [
  {
    name: "name",
    label: "Name",
    type: "text",
    placeholder: "e.g. Sample record",
    required: true,
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "What is this record for?",
    required: true,
  },
];
