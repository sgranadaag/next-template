import type { ExampleSchema } from "@shared/example/example.types";

export const EXAMPLE_SCHEMA_MOCK: ExampleSchema = {
  title: "Example title",
  description: "Example description",
  highlights: [
    { title: "First", description: "First description" },
    { title: "Second", description: "Second description" },
  ],
};
