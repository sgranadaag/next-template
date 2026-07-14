"use client";

import type { ReactNode } from "react";

import { ExampleProvider } from "@context/example.context";
import { ThemeProvider } from "@context/theme.context";

/**
 * Compose every domain context provider here. Add new providers for new
 * entities in this file only — nowhere else should need to know about them.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ExampleProvider>{children}</ExampleProvider>
    </ThemeProvider>
  );
}
