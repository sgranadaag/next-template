# Styling

SCSS only — no Tailwind, no CSS-in-JS, no CSS modules. Every visual style is
a class defined in `src/styles/`.

## The tree

`styles/` mirrors what it styles: `common/` follows `common/`, `pages/`
follows `app/`.

```
styles/
  globals.scss            the entry point, imported once from app/layout.tsx
  _variables.scss         design tokens as CSS custom properties
  _mixins.scss            shared layout/surface helpers
  _reset.scss
  common/
    _index.scss             forwards ui and layout
    ui/_<component>.scss    one partial per component in common/ui
    ui/_index.scss
    layout/_<component>.scss
    layout/_index.scss
  pages/
    _index.scss             forwards one entry per page
    _<page>.scss            a page whose styles fit in one partial
    <page>/                 a page with more than one partial
      _index.scss
      _<section>.scss
```

Every folder forwards its own partials from an `_index.scss`, and the folder
above forwards the folder. Adding a partial means one `@forward` line in the
`_index.scss` beside it — nothing else changes.

A partial that reaches for `_mixins.scss` imports it relative to its own
depth (`@use "../mixins" as *` at one level, `@use "../../mixins" as *` one
level deeper).

## Class names

BEM-ish: a block, its elements, its modifiers — `header`, `header__link`,
`btn--primary`. English, like every other name.

**The block is named for the component that emits it**, so a partial and its
component share one vocabulary: `header.component.tsx` emits `.header*`, and
`_header.scss` styles `.header*` and nothing else. A component that takes a
`className` prop lets its parent place it (`card grid__card`) without
knowing about the parent.

A modifier built from data goes through `toModifier` in `utils/dom.util.ts`,
never string-built inline.

## Tokens, not values

Reference tokens — `var(--color-*)`, `var(--spacing-*)`, `var(--radius-*)`,
`var(--shadow-*)`, `var(--transition-*)` — never a hardcoded hex, rem scale
or shadow inside a partial. That is what keeps a rebrand and the
`[data-theme="dark"]` block a one-file change. A color that sits *on* a
brand color is a token too (`--color-on-primary`), not `#fff`.

New component or section → new partial, plus its `@forward`. Don't inline
styles through the `style` prop or ad-hoc utility classes; add or extend a
class in the partial that owns that block.
