# Styling

SCSS only — no Tailwind, no styled-components/CSS-in-JS, no plain CSS
modules. Every visual style is a class defined in `src/styles/`.

- **Entry point**: `src/styles/globals.scss`, imported once from `app/layout.tsx`. It `@use`s, in order: `variables`, `reset`, then `components/*` partials, then `pages/*` partials.
- **`_variables.scss`**: CSS custom properties only (`--color-*`, `--spacing-*`, `--radius-*`, `--shadow-*`), with a `[data-theme="dark"]` override block. Don't introduce Sass `$variables` for values that need to change at runtime — use CSS custom properties keyed off a `data-theme` attribute. Note: nothing in this template currently sets that attribute (there is no theme toggle wired up); the dark-mode variables are scaffolding for whoever adds one.
- **`_mixins.scss`**: layout helpers (`flex(...)`) and shared surface styles (`card-surface`). Add a mixin here only if 2+ components need the same pattern.
- **`components/_<name>.scss`**: one partial per reusable UI component, named after the component (`_button.scss` for `Button`). Class names are BEM-ish: block (`btn`), modifier (`btn--primary`, `btn--sm`).
- **`pages/_<route>.scss`**: one partial per page, only for page-specific layout tweaks (max-width, spacing) — component styling belongs in `components/`, not here.
- New component → new partial + `@use` line in `globals.scss`. Don't inline styles via the `style` prop or ad-hoc utility classes — add/extend a class in the relevant partial instead.
- Reference theme colors via `var(--color-*)`, never hardcode hex values in component partials — that's what breaks dark mode.
