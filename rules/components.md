# Components

## Buttons

- **Primary**: `accent` background, `accentText` label, radius token, padding of `1.5 × unit` by `3 × unit`. One primary button per view region.
- **Secondary**: transparent, 1px `border`, `text` label.
- **Tertiary**: a text link in `accent`, underlined on hover.
- No gradients, glows, scale-on-hover or icon-plus-arrow combos. A trailing `→` is fine on one text link, not on every button.
- Visible focus: `outline: 2px solid var(--lk-accent); outline-offset: 2px`.

## Cards: use only when the content is an object

A card is fine for things you'd pick up: a product, a project, a file, a person, a post in a feed. Even then:

- 1px `border`, no shadow, radius token, `surface` or `bg` background.
- Everything in the card is clickable through one link (stretched link pattern), not three separate buttons.
- Don't nest cards inside cards.

For features, benefits, steps and stats, see the patterns in `layout.md`. They are not cards.

## Navigation

- Wordmark on the left, 3–5 text links, one primary action on the right.
- A sticky nav has a solid `bg` and a 1px bottom `border`. No blur.
- The current page is marked with weight or an underline, not a pill background.

## Forms

- Labels above inputs, always visible. A placeholder is not a label.
- Inputs: `bg` or `surface` fill, 1px `border`, radius token, 44px min height.
- Errors appear below the field in text, with a muted danger color and `aria-describedby`.

## Tables and data

- Left-align text, right-align numbers, tabular numerals.
- Rows separated by 1px `border` lines; no zebra stripes and no vertical lines unless the table is dense.
- Sticky header on long tables.

## States

Every interactive component needs default, hover, focus-visible, active, disabled and (where relevant) loading, empty and error states. Empty states get one sentence and one action. No illustration unless the user supplies one.

## Dialogs and menus

These are the only elements that get a shadow: one layer, neutral, e.g. `0 8px 24px rgb(0 0 0 / 0.12)`. Background overlay is a flat `rgb(0 0 0 / 0.4)`, not a blur.
