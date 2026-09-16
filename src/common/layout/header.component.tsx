import type { ReactElement } from "react";
import Link from "next/link";

import { NAVIGATION_SCHEMA } from "@schemas/navigation.schema";

const Header = (): ReactElement => {
  return (
    <header className="header">
      <Link href={NAVIGATION_SCHEMA.brand.href} className="header__brand">
        {NAVIGATION_SCHEMA.brand.label}
      </Link>

      <nav className="header__links">
        {NAVIGATION_SCHEMA.links.map((link) => (
          <Link key={link.href} href={link.href} className="header__link">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
};

export { Header };
