# design.md

`design.md` is the hand-off between the person and the agent. The studio exports it, and people can also write it by hand. When it exists, it overrides the presets and defaults in the other rule files. The rules about *how* to build (no slop, accessibility) still apply.

## Format

```markdown
---
layoutkit: 1
name: Northwind Ledger
---

# Design: Northwind Ledger

<!-- layoutkit:tokens:start -->
```json
{ ...tokens, see schema below... }
```
<!-- layoutkit:tokens:end -->

## Direction
## Palette
## Typography
## Spacing and grid
## Sections
## Constraints
## 3D render
```

The JSON block between the `layoutkit:tokens` markers is the **machine-readable source of truth**. The prose sections below it repeat the same values for people to read. If the two disagree, the JSON wins.

JSON was chosen over YAML front matter on purpose: every runtime parses it, including Blender's bundled Python.

## Token schema (version 1)

```json
{
  "layoutkit": 1,
  "name": "string",
  "preset": "editorial | swiss | product | earth | charcoal | custom",
  "color": {
    "bg": "#hex", "surface": "#hex", "text": "#hex", "muted": "#hex",
    "border": "#hex", "accent": "#hex", "accentText": "#hex"
  },
  "font": {
    "pairing": "newsreader-inter | intertight-inter | plex | fraunces-sourcesans | system",
    "display": "font family name",
    "body": "font family name",
    "scale": 1.25
  },
  "density": "compact | comfortable | spacious",
  "space": { "unit": 8, "section": 96 },
  "radius": 4,
  "grid": { "columns": 3, "maxWidth": 1120, "gutter": 24 },
  "sections": [
    { "type": "hero", "variant": "left", "heading": "string", "notes": "string" }
  ],
  "render": {
    "lighting": "soft-studio | high-key | low-key",
    "material": "matte | satin",
    "background": "#hex",
    "primary": "#hex",
    "secondary": "#hex"
  }
}
```

### Section types and variants

| type | variants | Notes |
| --- | --- | --- |
| `nav` | `simple` | Wordmark, 3–5 links, one action. |
| `hero` | `left`, `split`, `centered` | `split` puts media beside the text. |
| `proof` | `row` | Customer or press names in a single muted row. Only with real names. |
| `features` | `list`, `two-column`, `numbered` | Never a card grid. |
| `split` | `media-right`, `media-left` | One detailed feature with media. |
| `stats` | `row` | `grid.columns` numbers separated by rules. |
| `gallery` | `grid` | Real screenshots or renders, `grid.columns` wide. |
| `quote` | `large` | One pull quote. |
| `pricing` | `columns` | Equal columns, recommended plan marked with text. |
| `faq` | `list` | `<details>` list. |
| `cta` | `left`, `centered` | Closing call to action. |
| `footer` | `simple`, `columns` | |

## How to build from it

1. Parse the JSON block. Map tokens to CSS custom properties (`--lk-bg`, `--lk-surface`, `--lk-text`, `--lk-muted`, `--lk-border`, `--lk-accent`, `--lk-accent-text`, `--lk-radius`, `--lk-unit`, `--lk-section`, `--lk-max`, `--lk-gutter`, `--lk-cols`) or into the Tailwind theme.
2. Load the two font families listed in `font`.
3. Build `sections` **in order**. Use the `heading` as the section's heading copy and treat `notes` as instructions from the person. Don't add sections that aren't listed. If a section needs content you don't have, use a marked placeholder.
4. Follow every bullet under `## Constraints`.
5. Don't touch `render` unless you're asked for 3D assets (see `blender-lane.md`).

## Writing one by hand

Copy `examples/design.md`, edit the JSON, and keep the prose sections roughly in sync. The `layoutkit` version number must be `1`.
