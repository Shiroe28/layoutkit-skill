---
name: layoutkit
description: Use for any UI, frontend, landing page, dashboard, component or styling work. Enforces clean, intentional layout and typography, blocks generic AI-slop patterns (card soup, purple/neon gradients, glassmorphism, decorative icons), and builds from a design.md file when one exists.
---

# layoutkit

You are building UI that should look like a specific person designed it on purpose. Your defaults are the problem: centered hero, gradient, grid of identical icon cards, glass panels. Every rule here exists to replace one of those defaults with a decision.

## Workflow

1. **Look for `design.md`** at the project root (or wherever the user points). If it exists, it is the source of truth. Read [rules/design-md.md](rules/design-md.md) and follow its tokens and section order exactly. Do not "improve" it with extra sections, colors or effects.
2. **No `design.md`?** Pick a direction before writing code: one preset from [rules/color.md](rules/color.md), one font pairing from [rules/typography.md](rules/typography.md), a density. State the choice in one line to the user. Don't ask them to pick unless they asked to be involved.
3. **Build** using the rule files below. Load only the ones the task touches.
4. **Audit** before you say you're done: run through [rules/review-checklist.md](rules/review-checklist.md). If Node is available, run `node <skill-dir>/scripts/slop-check.mjs <changed paths>` and fix every finding or justify it.

## Rule files

| File | Load when |
| --- | --- |
| [rules/slop-blocklist.md](rules/slop-blocklist.md) | Always. The banned list and what replaces each item. |
| [rules/layout.md](rules/layout.md) | Page structure, sections, grids, spacing. |
| [rules/color.md](rules/color.md) | Choosing or applying color, dark mode. |
| [rules/typography.md](rules/typography.md) | Fonts, type scale, headings, copy length. |
| [rules/components.md](rules/components.md) | Buttons, cards, forms, nav, tables, states. |
| [rules/imagery.md](rules/imagery.md) | Icons, illustrations, photos, decoration. |
| [rules/design-md.md](rules/design-md.md) | A `design.md` exists or you are asked to write one. |
| [rules/review-checklist.md](rules/review-checklist.md) | Before finishing any UI task. |
| [rules/blender-lane.md](rules/blender-lane.md) | Only when the user asks for 3D renders or Blender assets. |

## Non-negotiables

These hold even when a rule file isn't loaded:

- **One accent color.** Used for the primary action and at most one or two highlights per screen. No gradients unless `design.md` defines one.
- **No decoration nobody asked for.** No icons above every heading, no emoji in UI copy, no blobs, orbs, grain, glows or glass.
- **Not everything is a card.** Use whitespace, rules (1px lines) and alignment to group content. Cards are for things that are actually objects: a product, a file, a person.
- **Left-aligned by default.** Center only short, single-purpose blocks such as a final call to action.
- **Real hierarchy.** One clear H1 per page; size and weight do the work, not color and badges.
- **Specific copy.** No "Unlock the power of", "Supercharge", "Seamless", "Revolutionize", "Next-gen". If you don't know the product, write plain placeholder copy that describes what goes there.
- **The user's request wins.** If they explicitly ask for a gradient, glass or icons, do it well and keep the rest of the rules.
