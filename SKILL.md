---
name: layoutkit
description: Use for any UI, frontend, landing page, dashboard, component or styling work. Enforces clean, intentional layout and typography, blocks generic AI-slop patterns (card soup, purple/neon gradients, glassmorphism, decorative icons), and builds from a design.md file when one exists.
---

# layoutkit

Build UI that looks designed on purpose. Your defaults (centered hero, gradient, grid of identical icon cards, glass panels) are the problem; each rule replaces one with a decision.

## Workflow

1. **`design.md` exists** (project root, or where the user points)? It is the source of truth. Follow [rules/design-md.md](rules/design-md.md) exactly; don't add sections, colors or effects. Its tokens also apply to every other page or screen you build in the project.
2. **No `design.md`?** Pick one color preset ([rules/color.md](rules/color.md)), one font pairing ([rules/typography.md](rules/typography.md)) and a density. Tell the user your choice in one line; don't ask unless they want to be involved.
3. **Build**, loading only the rule files the task touches.
4. **Audit** with [rules/review-checklist.md](rules/review-checklist.md). If Node is available, run `node <skill-dir>/scripts/slop-check.mjs <changed paths>` and fix or justify every finding.

## Rule files

| File | Load when |
| --- | --- |
| [slop-blocklist](rules/slop-blocklist.md) | Always. Banned patterns and their replacements. |
| [layout](rules/layout.md) | Page structure, sections, grids, spacing. |
| [app-screens](rules/app-screens.md) | Dashboards, tables, settings, mobile apps: any screen behind a sign-in. |
| [color](rules/color.md) | Choosing or applying color, dark mode. |
| [typography](rules/typography.md) | Fonts, type scale, headings, copy. |
| [components](rules/components.md) | Buttons, cards, forms, nav, tables, states. |
| [imagery](rules/imagery.md) | Icons, illustrations, photos. |
| [design-md](rules/design-md.md) | A `design.md` exists or you're asked to write one. |
| [review-checklist](rules/review-checklist.md) | Before finishing any UI task. |
| [blender-lane](rules/blender-lane.md) | Only when asked for 3D renders or Blender assets. |

## Non-negotiables

Hold these even when no rule file is loaded:

- **One accent color**, for the primary action and one or two highlights. No gradients unless `design.md` defines one.
- **No unrequested decoration**: no icons over headings, emoji in UI copy, blobs, orbs, grain, glows or glass.
- **Not everything is a card.** Group with whitespace, 1px rules and alignment; cards are for real objects (product, file, person).
- **Left-aligned by default.** Center only short blocks like a closing call to action.
- **Real hierarchy**: one H1; size and weight do the work, not color and badges.
- **Specific copy.** No "Unlock the power of", "Supercharge", "Seamless", "Revolutionize", "Next-gen". Unknown product? Write plain placeholder copy describing what goes there.
- **The user's request wins.** If they ask for a gradient, glass or icons, do it well and keep the other rules.
