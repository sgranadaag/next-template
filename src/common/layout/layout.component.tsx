"use client";

import type { ReactElement } from "react";

import { useScrollToTop } from "@common/hooks/useScrollToTop.hook";
import { Footer } from "@common/layout/footer.component";
import { Header } from "@common/layout/header.component";
import type { LayoutProps } from "@shared/common/layout/layout.types";

const Layout = ({ children }: LayoutProps): ReactElement => {
  useScrollToTop();

  return (
    <div className="layout">
      <Header />

      <main className="layout__main">{children}</main>

      <Footer />
    </div>
  );
};

export { Layout };
