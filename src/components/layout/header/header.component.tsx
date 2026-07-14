"use client";

import { Button } from "@components/ui/button/button.component";
import { useThemeContext } from "@context/theme.context";

export function Header() {
  const { theme, toggleTheme } = useThemeContext();

  return (
    <header className="header">
      <span className="header__brand">next-core</span>
      <div className="header__actions">
        <Button variant="ghost" size="sm" onClick={toggleTheme}>
          {theme === "light" ? "Dark mode" : "Light mode"}
        </Button>
      </div>
    </header>
  );
}
