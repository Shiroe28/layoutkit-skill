# Blender lane (optional)

Load this file only when the user asks for 3D assets: a hero render, product props, a studio shot. Everything else in layoutkit works without Blender.

The point of this lane is that a 3D render is a **deliberate asset matched to the page**, not decoration. It takes its palette, its lighting mood and even its corner radius from `design.md`, so it looks as if it was made for the page rather than pulled from a stock library.

## Rules for any 3D asset

- **Colors come from `design.md` only.** Backdrop = `render.background` (normally `color.bg`), hero object = `render.primary` (the accent), secondary object = `render.secondary`, supports = `color.surface`. No other hues.
- **The accent appears on one object.** Apply the page's 90/8/2 idea to the scene: mostly backdrop and support, a little secondary, one accent form.
- **Lighting follows `render.lighting`**: `soft-studio` (large soft key, gentle fill, light rim), `high-key` (bright, low contrast, airy shadows) or `low-key` (one directional key and a rim, deep shadows; for dark palettes).
- **Material follows `render.material`**: `matte` (roughness ≈ 0.65) or `satin` (≈ 0.3). No chrome, glass, iridescence, neon emission or holographic shaders.
- **Corners match the UI.** Bevel width scales with the `radius` token, so a square UI gets crisp forms and a softer UI gets softer ones.
- **No floating-orb clichés.** Objects rest on the floor of a seamless cyclorama and cast real shadows. No hovering blobs, glowing particles or abstract gradient spheres.
- **Use Standard color management by default** so the backdrop matches the page's `bg` hex. Use AgX only when the user prefers a filmic look over exact color.
- **Compose for the layout.** For a `hero` with variant `split`, render 4:3 or 1:1 with the subject centered. For `left`, render 16:9 with the subject offset right and open space on the left. Leave margin; the page crops nothing.
- **Export** PNG (or WebP after conversion) at 2× the displayed size, plus a transparent variant if the page needs one. Give each `<img>` a meaningful `alt`.

## Path A: headless Python (Codex 6.3 Astra and other script-first agents)

Use the reference script. It reads `design.md` directly; Blender's bundled Python parses the JSON tokens block without any extra packages.

```bash
# 1. Check the plan without Blender (plain Python)
python blender/render_hero.py --design design.md --dry-run

# 2. Render
blender -b -P blender/render_hero.py -- --design design.md --out public/hero.png --prop abstract

# Variants
blender -b -P blender/render_hero.py -- --design design.md --out public/hero-pedestal.png --prop pedestal --width 1200 --height 1200
blender -b -P blender/render_hero.py -- --design design.md --out public/hero-cut.png --engine cycles --transparent
blender -b -P blender/render_hero.py -- --design design.md --save-blend renders/hero.blend   # keep the scene for hand edits
```

Agent workflow:

1. Run `--dry-run` and confirm that the resolved colors, lighting and bevel match `design.md`.
2. Render at the size the layout needs (see Compose above). Use `--engine cycles` for the final image: EEVEE is fine for quick checks, but its soft shadows can make objects look lifted off the floor.
3. Open the PNG and check it: is the accent on one object only, does the backdrop match the page `bg`, and are the shadows grounded? Re-render with adjusted flags if not.
4. Reference the file from the page and remove any media placeholder it replaces.

To go beyond the three built-in props, copy `build_props()` and keep the rules above. Model the user's real product if they provide a mesh (`bpy.ops.wm.obj_import` / `bpy.ops.import_scene.gltf`) and apply the `primary`/`support` materials to it.

## Path B: Blender MCP (Claude and Claude Code)

With a Blender MCP connector (for example Blender Lab or `mcp-for-blender`) connected to a running Blender:

1. **Inspect** the open scene with the connector's scene-info tool. Don't delete work the user has in the file without asking. If the scene isn't empty, work in a new scene (`bpy.ops.scene.new(type='EMPTY')`).
2. **Build** with the connector's Python execution tool. The simplest reliable route is to send the functions from `blender/render_hero.py` (everything above the CLI section), then call:
   ```python
   import argparse
   args = argparse.Namespace(prop="abstract", width=1600, height=1000, engine="eevee",
                             samples=64, view="standard", transparent=False, out="//hero.png")
   plan = build_plan(load_tokens("/absolute/path/to/design.md"), args)
   render(plan)
   ```
   Note that `render()` resets Blender to factory settings first. If the user's file must be kept, run the individual builders (`cyclorama`, `build_camera`, `build_props`, `build_lights`, `build_world`) in the new scene instead.
3. **Look** at the result with the connector's viewport screenshot tool (or the rendered file) before reporting back, and check it against the rules above.
4. **Iterate in small steps**: one change per call (move the key light, swap the prop, adjust the bevel) so each step can be checked.

Connector tool names differ between servers. Use whatever the connected server exposes for scene info, Python execution and screenshots, and tell the user if one of those capabilities is missing.

## When not to use this lane

- The user has real product photos or screenshots. Use those instead; they're always better.
- The page is a dashboard, docs site or app UI. 3D hero art rarely belongs there.
- The user didn't ask for it. Don't add a render just to fill a hero.
