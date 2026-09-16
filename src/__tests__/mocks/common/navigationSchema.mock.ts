import type { NavigationSchema } from "@shared/navigation.types";

export const NAVIGATION_SCHEMA_MOCK: NavigationSchema = {
  brand: { label: "Brand", href: "/" },
  links: [
    { label: "First", href: "/first" },
    { label: "Second", href: "/second" },
  ],
};
