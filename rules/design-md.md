# design.md

`design.md` is the hand-off between the person and the agent. The studio exports it, and people can also write it by hand. When it exists, it overrides the presets and defaults in the other rule files. The rules about *how* to build (no slop, accessibility) still apply.

## Format

~~~markdown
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
~~~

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
    { "type": "hero", "variant": "left", "heading": "string", "notes": "string" },
    {
      "type": "custom", "variant": "2:1", "heading": "string", "notes": "string",
      "columns": [
        [{ "kind": "text", "text": "string" }],
        [{ "kind": "image", "ratio": "4:3", "caption": "string" }]
      ]
    }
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
| `custom` | `1`, `1:1`, `2:1`, `1:2`, `1:1:1`, `1:1:1:1` | Built by hand in the studio. The variant is the column ratio; `columns` holds the elements. See below. |

### Custom sections

A `custom` section is a row of columns that the person arranged by hand. Its `variant` is the column ratio (`2:1` means the first column is twice as wide as the second). Its `heading` is only a label for the section list, not copy for the page. `columns` is an array with one entry per column, and each entry is an ordered list of elements:

| `kind` | Fields | Build as |
| --- | --- | --- |
| `heading` | `level` (2 or 3), `text` | `<h2>` or `<h3>` in the type scale |
| `text` | `text` | A paragraph in `muted`, max ~65ch |
| `button` | `style` (`primary` or `secondary`), `text` | The primary or secondary button from `components.md` |
| `image` | `ratio` (`16:9`, `4:3`, `1:1`, `3:4`), `caption` | Real media at that aspect ratio. The caption says what belongs there; use a marked placeholder if you don't have it. |
| `list` | `items` (strings) | A `<ul>` with accent-colored markers |
| `divider` | none | A 1px rule in `border` |

```json
{
  "type": "custom", "variant": "1:2", "heading": "Audit trail",
  "columns": [
    [
      { "kind": "heading", "level": 2, "text": "Matching you can audit" },
      { "kind": "text", "text": "Every match records the rule that made it." },
      { "kind": "button", "style": "primary", "text": "Read the guide" }
    ],
    [ { "kind": "image", "ratio": "4:3", "caption": "Audit log screenshot" } ]
  ]
}
```

Build custom sections exactly as listed: same ratio, same elements, same order. Columns share the page grid and gutter, stack into one column on phones, and four-column rows drop to two on tablets. The other rules still apply. A column of elements is not an excuse for card styling, icons or extra decoration.

## How to build from it

1. Parse the JSON block. Map tokens to CSS custom properties (`--lk-bg`, `--lk-surface`, `--lk-text`, `--lk-muted`, `--lk-border`, `--lk-accent`, `--lk-accent-text`, `--lk-radius`, `--lk-unit`, `--lk-section`, `--lk-max`, `--lk-gutter`, `--lk-cols`) or into the Tailwind theme.
2. Load the two font families listed in `font`.
3. Build `sections` **in order**. Use the `heading` as the section's heading copy and treat `notes` as instructions from the person. For `custom` sections, build the `columns` and their elements exactly as listed instead. Don't add sections that aren't listed. If a section needs content you don't have, use a marked placeholder.
4. Follow every bullet under `## Constraints`.
5. Don't touch `render` unless you're asked for 3D assets (see `blender-lane.md`).

## Writing one by hand

Copy `examples/design.md`, edit the JSON, and keep the prose sections roughly in sync. The `layoutkit` version number must be `1`.
