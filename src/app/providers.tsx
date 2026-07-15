"use client";

import type { ReactElement, ReactNode } from "react";
import { ExampleProvider } from "@context/example.context";

const PROVIDERS_REGISTER = [ExampleProvider];

const Providers = ({ children }: { children: ReactNode }): ReactElement => {
  return PROVIDERS_REGISTER.reduceRight<ReactElement>(
    (acc, Provider) =>
      <Provider>{acc}</Provider>,
    <>{children}</>
  );
};

export { Providers };
