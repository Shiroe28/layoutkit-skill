# Layout

## Grid and width

- Content sits in one container: `max-width` from `grid.maxWidth` (default 1120px), centered, with side padding of `2 × space.unit` on small screens and `3 × space.unit` from 768px up.
- Every section aligns its left edge to that container. Headings, body copy and media share the same edge. Ragged starting points are the most common reason a page feels "off".
- Body text is capped at roughly 65 characters per line (`max-width: 65ch`), even inside wide sections.
- Multi-item sections use `grid.columns` columns (1–4) on wide screens, 2 at tablet width and 1 on phones. Use CSS grid with `gap: grid.gutter`.

## Spacing

- Everything is a multiple of `space.unit` (6, 8 or 10px, set by density). No one-off values like 13px or 27px.
- Vertical rhythm between sections is `space.section` (60 / 96 / 130px, always a multiple of `space.unit`). Inside a section, use 2–3 steps of the scale, and keep the step from heading to its content smaller than the gap between groups.
- Related things sit closer together than unrelated things. If two elements are equidistant from everything, the reader can't tell what belongs to what.

## Section patterns

Prefer these over card grids:

| Content | Pattern |
| --- | --- |
| 3–6 features | **List**: a heading and paragraph per row, separated by 1px rules, optionally in two columns (label left, text right). |
| A process | **Numbered sequence**: large tabular numerals in a narrow column, text beside them. |
| One key feature | **Split**: text in 5 columns, media in 7, alternating sides only when there are several. |
| Proof | **Quote**: one large pull quote set in the display font, with name and role in small text. |
| Facts | **Stats row**: numbers in the display font, labels beneath, separated by vertical rules. No icons. |
| Questions | **FAQ**: `<details>`/`<summary>` list with dividers. |

## Page order

Default landing page order: nav → hero → (proof) → features → split detail → quote → pricing/FAQ → closing CTA → footer. Leave out anything you don't have real content for. A short page with real content beats a long page with filler.

## Hero

- Left-aligned headline (one sentence, ≤ 12 words), one supporting sentence, one primary and at most one secondary action.
- Media sits beside the text (split) or below it at full container width. It does not sit behind the text.
- The hero doesn't have to fill the viewport. Let the next section peek in so people know to scroll.

## Responsive

- Design mobile first. Check 375px, 768px and 1280px.
- Nav collapses into a single menu button below 768px. No hamburger on desktop.
- Tap targets are at least 44×44px.
