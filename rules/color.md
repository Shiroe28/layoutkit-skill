# Color

## Roles

Every palette has exactly these roles. Don't invent new ones mid-build.

| Token | Use |
| --- | --- |
| `bg` | Page background. |
| `surface` | Slightly offset areas: code blocks, inputs, an emphasized band. One step from `bg`, never more. |
| `text` | Body and headings. |
| `muted` | Secondary text, captions, placeholders. Must still pass 4.5:1 on `bg`. |
| `border` | 1px dividers, input outlines, table rules. |
| `accent` | Primary buttons, links, focus ring, one highlight per view. |
| `accentText` | Text on top of `accent`. |

Status colors (success/warning/danger) are added only when the UI needs them, and are muted to match the palette.

## Presets

Pick one when no `design.md` exists. These match the studio presets.

| Preset | bg | surface | text | muted | border | accent | accentText |
| --- | --- | --- | --- | --- | --- | --- | --- |
| editorial | `#F7F4EE` | `#EFEBE3` | `#1C1A17` | `#6B655C` | `#DDD6CA` | `#B4532A` | `#FFFFFF` |
| swiss | `#FFFFFF` | `#F4F4F4` | `#111111` | `#5E5E5E` | `#E2E2E2` | `#D7261E` | `#FFFFFF` |
| product | `#FBFBFA` | `#F2F3F5` | `#17191C` | `#5F6670` | `#E3E5E8` | `#2453C7` | `#FFFFFF` |
| earth | `#F3F1EA` | `#E9E6DC` | `#22251F` | `#63675C` | `#D8D4C6` | `#4F6B3A` | `#FFFFFF` |
| charcoal | `#17181A` | `#202124` | `#ECEAE5` | `#A09D96` | `#2E3033` | `#D9A65B` | `#17181A` |

## Rules

- **90/8/2.** Roughly 90% neutrals (`bg`, `surface`), 8% `text`/`muted`, 2% `accent`. If the accent shows up more than three times above the fold, you're overusing it.
- **No gradients** unless `design.md` explicitly defines one. Never purple-to-blue, never on text.
- **Contrast:** body text ≥ 4.5:1, large text and UI outlines ≥ 3:1. Check `muted` on `surface`, not just on `bg`.
- **Don't use pure black or pure white for both bg and text.** Tint one of them slightly.
- **Dark mode** is its own palette (like `charcoal`), not inverted colors. Lower the accent's saturation and drop shadows entirely.
- Express tokens as CSS custom properties (`--lk-bg`, `--lk-accent`, …) or in the Tailwind theme. Never hard-code hex values in components.
