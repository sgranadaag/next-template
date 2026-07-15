"use client";

import type { ReactElement, ReactNode } from "react";
import { Provider } from "react-redux";
import { store } from "@store";

const Providers = ({ children }: { children: ReactNode }): ReactElement => {
  return <Provider store={store}>{children}</Provider>;
};

export { Providers };
