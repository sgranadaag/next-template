import type { NavigationSchema } from "@shared/navigation.types";

export const NAVIGATION_SCHEMA: NavigationSchema = {
  brand: { label: "next-core", href: "/" },
  links: [
    { label: "Home", href: "/" },
    { label: "Example", href: "/example" },
  ],
};
