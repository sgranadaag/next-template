import type { Metadata } from "next";
import type { ReactNode } from "react";

import "../styles/globals.scss";
import { Providers } from "./providers";
import { Layout } from "@common/layout/layout.component";

export const metadata: Metadata = {
  title: "next-core",
  description: "Reusable Next.js microfrontend template",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <Providers>
          <Layout>{children}</Layout>
        </Providers>
      </body>
    </html>
  );
}
