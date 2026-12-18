# Slop blocklist

Each banned pattern comes with its replacement. If you catch yourself reaching for the left column, use the right one.

## Visual

| Banned | Do instead |
| --- | --- |
| Purple, violet, indigo-to-pink or "neon" gradients (backgrounds, buttons, borders, text) | A flat surface from the palette. Get depth from tonal steps (`bg` → `surface`) and from spacing. |
| Gradient text (`background-clip: text`) on headings | Solid `text` color. Emphasis comes from weight, size or a single accent-colored word if it truly matters. |
| Glassmorphism: `backdrop-filter: blur`, translucent white panels, frosted nav | An opaque surface with a 1px `border` line. A sticky nav gets a solid `bg` and a bottom border. |
| Glows, colored drop shadows, `box-shadow` stacks over 2 layers | No shadow, or one small neutral shadow on elements that float (menus, dialogs). |
| Blobs, orbs, mesh gradients, noise/grain overlays, floating 3D shapes behind content | Nothing. Let the type and layout carry the page. If imagery is needed, use real product shots or a deliberate render (see blender-lane.md). |
| Rounded everything at 16–24px | One radius token, applied consistently. 0–6px reads as considered; pill shapes only for tags or toggles. |
| Dark mode as "black + neon accent" | A charcoal background (not pure #000), off-white text, an accent desaturated enough to sit comfortably. |

## Structure

| Banned | Do instead |
| --- | --- |
| Card soup: 3/6/9 identical rounded boxes, each with an icon, title and two lines | A list with dividers, a two-column definition layout, or a numbered sequence. Vary emphasis: one item can lead. |
| Bento grids as a default | Use a bento grid only when the items really differ in importance and have real visuals to show. |
| Every section centered, with an eyebrow, an H2 and a subtitle | Left-aligned headings on a shared grid edge. Drop the eyebrow unless it's real navigation context. |
| Sections stacked in identical full-width bands with alternating backgrounds | Keep one background and separate sections with spacing and a hairline rule where needed. |
| Logo walls of fake companies ("Acme", "Globex") | Leave the section out, or use clearly labeled placeholders the user will replace. |
| Fake stats ("10x faster", "99.9%", "50k+ users") | Real numbers from the user, or a clear `TODO` placeholder. |
| Testimonial carousels with stock avatars | One or two quotes, set in type, with name and role. No avatar unless a real photo exists. |
| Pricing with a glowing "Most popular" card scaled to 1.05 | Equal columns. Mark the recommended plan with a text label and the accent-colored button. |

## Decoration and copy

| Banned | Do instead |
| --- | --- |
| An icon above every heading or feature (Lucide/Heroicons sprinkled everywhere) | No icon. Use icons only where they help recognition: nav actions, file types, status, buttons that are icon-only (with a label). |
| Emoji in headings, buttons or badges (✨🚀⚡) | Words. |
| "✨ New" pill badges above the hero | A plain text link to a changelog if there really is news. |
| Hype copy: "Unlock", "Supercharge", "Seamless", "Revolutionize", "Elevate", "Next-gen", "Game-changer", "Effortlessly" | Say what the product does, in the user's words, in one sentence. |
| Three-word fragment headings ("Fast. Simple. Powerful.") | A full sentence that makes a specific claim. |
| Lorem ipsum | Plausible, specific placeholder copy, marked as placeholder in a comment. |

## Motion

| Banned | Do instead |
| --- | --- |
| Fade-up-on-scroll on every section | No scroll animation, or a single subtle one on the hero only. |
| Hover lift + shadow + scale on every card | A color or underline change on the interactive element. |
| Animated gradient borders, shimmer, typing effects | Nothing. Always honor `prefers-reduced-motion`. |
