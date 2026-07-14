"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAV_ITEMS } from "@constants/navigation.constants";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav className="sidebar">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={["sidebar__link", pathname === item.href && "sidebar__link--active"]
            .filter(Boolean)
            .join(" ")}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
