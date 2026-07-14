import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AppLayout } from "@components/layout/appLayout/appLayout.component";
import { AppProviders } from "@context/app.provider";

import "../styles/globals.scss";

export const metadata: Metadata = {
  title: "next-core",
  description: "Reusable Next.js microfrontend template",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppProviders>
          <AppLayout>{children}</AppLayout>
        </AppProviders>
      </body>
    </html>
  );
}
