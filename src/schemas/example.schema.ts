import type { ExampleSchema } from "@shared/example/example.types";

export const EXAMPLE_SCHEMA: ExampleSchema = {
  title: "Rick and Morty characters",
  description:
    "Everything below is read from the public API through the same flow every entity follows in this template.",
  highlights: [
    {
      title: "Config",
      description: "config/api/example.config.ts declares the base URL and every endpoint the service exposes.",
    },
    {
      title: "State",
      description: "actions/, slices/ and selectors/ own the data and hand it to the page.",
    },
    {
      title: "Presentation",
      description: "app/example/_components/ composes the page out of the components in common/ui.",
    },
  ],
};
