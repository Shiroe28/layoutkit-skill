# layoutkit studio

Design a website, dashboard or mobile screen in your browser and export it as `design.md` or a ready-to-paste AI prompt. There's no backend and no build step.

## Run it

Use the hosted copy at https://shiroe28.github.io/layoutkit-skill/, which redeploys whenever `studio/` changes on `main`. Or open `index.html` in a browser. Double-clicking the file works. To serve it instead:

```bash
npx serve studio      # or: python -m http.server -d studio
```

The font pairings load from Google Fonts when you're online. The **System UI** pairing needs no network at all.

## What you can do

| Area | Controls |
| --- | --- |
| Templates | The first visit opens **Templates**. Websites: SaaS product, agency or studio, restaurant or café, professional services, online shop, personal portfolio, or a blank page. Apps: a web dashboard, **Table booking** or **Music player**. Both phone templates switch to Mobile. Select the tab bar and choose **Floating glass (mobile)** under **Variant** to try the frosted look. The player previews the controls without playing audio. Each sets the palette, fonts, spacing, sections and copy for that kind of business. Open it again from the top bar; Undo brings back the page you had. |
| Canvas | The preview renders at the real page width (1280 / 768 / 375px) and scales to fit. Zoom with the toolbar, **Ctrl + scroll** or pinch. **Fit width** and **Fit page** zoom out to show everything. **Focus** hides both side panels so the page gets the whole window. Pan with **Space + drag**, middle-drag, or by dragging the empty canvas. |
| Add to page | Drag a **layout** (1, 1:1, 2:1, 1:2, 1:1:1, 1:1:1:1) between sections to create a custom section. Drag an **element** (heading, text, button, image, list, divider) into a column, or between sections to wrap it in a new one. Clicking a chip adds it after the current selection instead. |
| Editing on the page | Hover a section and drag its handle to move it, or use its ↑ ↓ Copy × buttons. Drag elements within and between columns. **Double-click** any text on the page to edit it in place: headings, body copy, button labels, nav and footer links, quotes, prices, FAQ answers, captions (Enter saves, Escape cancels; clearing a field restores the sample text). Everything snaps to the layout, so the page stays responsive. |
| Sections list | The same sections as a list. Drag to reorder (or use ↑/↓, or Alt+↑/↓ on a focused item), add template sections, remove them. |
| Inspector | Selecting a section shows its heading (or name), variant or layout, and notes for the agent. Selecting an element shows its fields, such as heading level, button style, image ratio or list items. |
| Page type | **Site**, **Web app** (the Sidebar section becomes a left column) or **Mobile** (a phone frame with a top bar and bottom tabs). Exported as `shell` in design.md. **Add** offers website sections and app sections: sidebar, page header, chart, table, list rows, reservation, music player, settings form, empty state and tab bar. |
| Preset | Editorial, Swiss, Product, Earth or Charcoal. Editing any swatch switches to a custom palette. |
| Type and spacing | Font pairing, density (sets the spacing unit and the gap between sections), radius, grid columns, max width. |
| 3D render | Lighting and material settings, written into the `render` block for the Blender lane. |
| Saved presets | Saved by name in `localStorage`. **Export JSON** downloads the current layout plus every saved preset. **Import** accepts that JSON, a raw tokens JSON, or a `design.md`. |
| Export | **Export design.md** opens the output with Copy and Download buttons. **Copy Master Prompt** copies a ready-to-paste prompt with the design.md embedded in it. |

Your current layout autosaves, so a reload keeps your work. **Reset** restores the default layout and leaves saved presets alone.

### Keyboard

| Keys | Action |
| --- | --- |
| Ctrl+Z / Ctrl+Shift+Z (or Ctrl+Y) | Undo / redo |
| Delete or Backspace | Delete the selected element or section |
| Ctrl+D | Duplicate the selection |
| Alt+↑ / Alt+↓ | Move the selected element within its column (or a focused item in the sections list) |
| Enter | Edit the selected element's text |
| Escape | Select the parent section, then clear the selection |
| Ctrl + / Ctrl − / Ctrl 0 | Zoom in / out / 100% |
| Shift+1 / Shift+2 | Fit page / fit width |
| `\` | Focus: hide or show the side panels |
| Space + drag | Pan |

Use Cmd instead of Ctrl on macOS.

## Files

```
index.html      markup
studio.css      studio chrome
preview.css     preview styles, driven entirely by --lk-* tokens
js/data.js      presets, pairings, densities, section and element catalog
js/history.js   undo/redo snapshots
js/render.js    preview renderer (template and custom sections)
js/export.js    design.md / Master Prompt / token parsing
js/canvas.js    zoom and pan
js/dnd.js       pointer-based drag and drop on the canvas
js/app.js       state, selection, editing, storage, dialogs
```

The scripts are classic scripts, not ES modules, so the page still works from `file://`. The `design.md` format is specified in [`../rules/design-md.md`](../rules/design-md.md).
