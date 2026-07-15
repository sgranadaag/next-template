"use client";

import type { ReactElement, ReactNode } from "react";

// This branch has no state manager wired up. A forked stable/* branch wraps
// `children` with its state layer's provider here (e.g. Redux's
// `<Provider store={store}>`, a custom Context provider) — see
// .claude/rules/state-layer.md for the contract.
const Providers = ({ children }: { children: ReactNode }): ReactElement => {
  return <>{children}</>;
};

export { Providers };
