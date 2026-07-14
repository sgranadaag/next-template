import type { Metadata } from "next";
import type { ReactNode } from "react";

import "../styles/globals.scss";

export const metadata: Metadata = {
  title: "next-core",
  description: "Reusable Next.js microfrontend template",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
         {children}
      </body>
    </html>
  );
}
