---
layoutkit: 1
name: "Northwind Ledger"
---

# Design: Northwind Ledger

<!-- layoutkit:tokens:start -->
```json
{
  "layoutkit": 1,
  "name": "Northwind Ledger",
  "preset": "editorial",
  "color": {
    "bg": "#F7F4EE",
    "surface": "#EFEBE3",
    "text": "#1C1A17",
    "muted": "#6B655C",
    "border": "#DDD6CA",
    "accent": "#B4532A",
    "accentText": "#FFFFFF"
  },
  "font": {
    "pairing": "newsreader-inter",
    "display": "Newsreader",
    "body": "Inter",
    "scale": 1.333
  },
  "density": "comfortable",
  "space": {
    "unit": 8,
    "section": 96
  },
  "radius": 4,
  "grid": {
    "columns": 3,
    "maxWidth": 1120,
    "gutter": 24
  },
  "sections": [
    {
      "type": "nav",
      "variant": "simple",
      "heading": "Northwind"
    },
    {
      "type": "hero",
      "variant": "split",
      "heading": "Invoices that reconcile themselves before month-end"
    },
    {
      "type": "features",
      "variant": "list",
      "heading": "What changes on day one"
    },
    {
      "type": "split",
      "variant": "media-right",
      "heading": "Every payment matched to its invoice, with the reasoning shown"
    },
    {
      "type": "quote",
      "variant": "large",
      "heading": "Customer quote"
    },
    {
      "type": "cta",
      "variant": "left",
      "heading": "Close your books two days sooner"
    },
    {
      "type": "footer",
      "variant": "simple",
      "heading": "Footer"
    }
  ],
  "render": {
    "lighting": "soft-studio",
    "material": "matte",
    "background": "#F7F4EE",
    "primary": "#B4532A",
    "secondary": "#1C1A17"
  }
}
```
<!-- layoutkit:tokens:end -->

## Direction

A calm, comfortable layout built on the Editorial preset, set in Newsreader for headings and Inter for body text. Hierarchy comes from type size, whitespace and 1px rules, not from color, cards or decoration.

## Palette

| Role | Value | Use |
| --- | --- | --- |
| `bg` | `#F7F4EE` | Page background |
| `surface` | `#EFEBE3` | Offset areas, inputs, media placeholders |
| `text` | `#1C1A17` | Headings and body |
| `muted` | `#6B655C` | Secondary text, captions |
| `border` | `#DDD6CA` | 1px dividers and outlines |
| `accent` | `#B4532A` | Primary action, links, focus ring |
| `accentText` | `#FFFFFF` | Text on accent |

## Typography

- Display: **Newsreader**
- Body: **Inter**
- Modular scale: 1.333 from a 16px base
- Headings: line-height 1.1, letter-spacing -0.01em; body: line-height 1.6, max 65ch

## Spacing and grid

- Density: comfortable (unit 8px, section gap 96px)
- Max width: 1120px, gutter 24px
- Columns for multi-item sections: 3
- Radius: 4px

## Sections

1. **Navigation** (`nav`, variant `simple`): Northwind
2. **Hero** (`hero`, variant `split`): Invoices that reconcile themselves before month-end
3. **Features** (`features`, variant `list`): What changes on day one
4. **Feature detail** (`split`, variant `media-right`): Every payment matched to its invoice, with the reasoning shown
5. **Quote** (`quote`, variant `large`): Customer quote
6. **Closing CTA** (`cta`, variant `left`): Close your books two days sooner
7. **Footer** (`footer`, variant `simple`): Footer

## Constraints

- Use only the seven palette tokens above. No other colors, and no gradients of any kind.
- The accent (`#B4532A`) is for the primary action and at most one or two highlights per screen.
- No glassmorphism or backdrop blur, glows, blobs, grain or decorative background shapes.
- Don't build feature sections as grids of identical icon cards. Use the variant listed for each section.
- No decorative icons above headings, and no emoji in UI copy.
- Use one radius everywhere: 4px.
- Every spacing value is a multiple of 8px. Sections are 96px apart.
- Content max width is 1120px. Multi-item sections use 3 columns on wide screens, 2 on tablets and 1 on phones.
- Left-align headings and body text. Center only the sections whose variant says `centered`.
- Build the sections in exactly the order listed, with no additions. Use marked placeholders for content you don't have.
- Body text contrast is at least 4.5:1, and every interactive element has a visible focus style.

## 3D render

Optional. Used only if 3D assets are requested (see `rules/blender-lane.md`).

- Lighting: Soft studio
- Material: matte
- Backdrop `#F7F4EE`, primary object `#B4532A`, secondary `#1C1A17`
