# layoutkit studio

A static page for laying out a site and exporting the decisions as `design.md`. There's no backend and no build step.

## Run it

Open `index.html` in a browser. Double-clicking the file works. To serve it instead:

```bash
npx serve studio      # or: python -m http.server -d studio
```

The font pairings load from Google Fonts when you're online. The **System UI** pairing needs no network at all.

## What you can do

| Area | Controls |
| --- | --- |
| Sections | Drag to reorder (or use ↑/↓, or Alt+↑/↓ on a focused item), add, remove. Select a section, in the list or by clicking it in the preview, to edit its heading, variant and notes for the agent. |
| Preset | Editorial, Swiss, Product, Earth or Charcoal. Editing any swatch switches to a custom palette. |
| Type and spacing | Font pairing, density (sets the spacing unit and the gap between sections), radius, grid columns, max width. |
| 3D render | Lighting and material settings, written into the `render` block for the Blender lane. |
| Saved presets | Saved by name in `localStorage`. **Export JSON** downloads the current layout plus every saved preset. **Import** accepts that JSON, a raw tokens JSON, or a `design.md`. |
| Export | **Export design.md** opens the output with Copy and Download buttons. **Copy Master Prompt** copies a ready-to-paste prompt with the design.md embedded in it. |

Your current layout autosaves, so a reload keeps your work. **Reset** restores the default layout and leaves saved presets alone.

## Files

```
index.html      markup
studio.css      studio chrome
preview.css     preview styles, driven entirely by --lk-* tokens
js/data.js      presets, pairings, densities, section catalog
js/render.js    preview renderer
js/export.js    design.md / Master Prompt / token parsing
js/app.js       state, drag-and-drop, storage, dialogs
```

The scripts are classic scripts, not ES modules, so the page still works from `file://`. The `design.md` format is specified in [`../rules/design-md.md`](../rules/design-md.md).
