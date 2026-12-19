# Review checklist

Before calling UI work finished, fix anything that fails or tell the user why it stays.

## Slop

- [ ] Nothing from `slop-blocklist.md` remains (gradients, glass, icon-card grids, decorative icons, emoji, hype words, fake logos/stats/testimonials).
- [ ] `node scripts/slop-check.mjs <paths>` reports no errors.

## Hierarchy and layout

- [ ] One H1, and it's the largest text.
- [ ] Sections share one left edge and max width; body lines ≤ ~65ch.
- [ ] Spacing values are multiples of the spacing unit; centered text only in short blocks.

## Color and type

- [ ] Only palette tokens; no stray hex values in components.
- [ ] Accent appears ≤ ~3 times above the fold.
- [ ] Text contrast ≥ 4.5:1 (including `muted` on `surface`); UI outlines ≥ 3:1.
- [ ] At most two font families and four weights.

## Matches design.md (if present)

- [ ] Sections in exactly the listed order, no extras; custom sections match their ratio and elements, in order.
- [ ] Token values match the JSON block; every `notes` field and Constraint bullet is honored.

## App screens (if any)

- [ ] Every screen uses the same shell and a page header with at most one primary action.
- [ ] Tables and lists have loading, empty and error states; status isn't shown by color alone.

## Accessibility and states

- [ ] Visible `:focus-visible` on every interactive element.
- [ ] Icon-only buttons have `aria-label`; images have meaningful `alt` (`alt=""` if decorative).
- [ ] Tap targets ≥ 44px; works at 375px, 768px and 1280px.
- [ ] Hover, focus, disabled, loading, empty and error states exist where relevant.
- [ ] Animations respect `prefers-reduced-motion`.
