# Review checklist

Run through this before you call UI work finished. Fix anything that fails, or tell the user why it stays.

## Slop scan

- [ ] No purple/violet/neon gradients, gradient text, glass/blur panels, glows, blobs or grain.
- [ ] No grid of identical icon cards. Features use a list, sequence or split pattern.
- [ ] No decorative icons on headings; no emoji in UI chrome.
- [ ] No hype words ("unlock", "supercharge", "seamless", "revolutionize", "next-gen", "elevate").
- [ ] No fake logos, fake stats or stock-avatar testimonials presented as real.
- [ ] `node scripts/slop-check.mjs <paths>` reports no errors.

## Hierarchy and layout

- [ ] Exactly one H1, and it's the largest text on the page.
- [ ] All sections share one left edge and one max width.
- [ ] Body text lines are ≤ ~65 characters.
- [ ] Spacing values are all multiples of the spacing unit.
- [ ] Centered text is limited to short blocks.

## Color and type

- [ ] Only the palette tokens are used; no stray hex values in components.
- [ ] The accent appears no more than ~3 times above the fold.
- [ ] Text contrast ≥ 4.5:1 (including `muted` on `surface`), UI outlines ≥ 3:1.
- [ ] At most two font families, four weights.

## Matches design.md (if present)

- [ ] Sections appear in exactly the listed order, with no extras.
- [ ] Custom sections match their column ratio and list exactly the listed elements, in order.
- [ ] Token values match the JSON block.
- [ ] Every `notes` field and every Constraint bullet is honored.

## Accessibility and states

- [ ] Every interactive element has a visible `:focus-visible` style.
- [ ] Icon-only buttons have `aria-label`; images have meaningful `alt` (or `alt=""` if decorative).
- [ ] Tap targets ≥ 44px; layout works at 375px, 768px, 1280px.
- [ ] Hover, focus, disabled, loading, empty and error states exist where relevant.
- [ ] Animations respect `prefers-reduced-motion`.
