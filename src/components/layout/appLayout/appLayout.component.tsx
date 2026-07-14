import type { ReactNode } from "react";

import { Header } from "@components/layout/header/header.component";
import { Sidebar } from "@components/layout/sidebar/sidebar.component";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-layout__main">
        <Header />
        <main className="app-layout__content">{children}</main>
      </div>
    </div>
  );
}
