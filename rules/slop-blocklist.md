# Slop blocklist

Banned pattern → what to do instead.

## Visual

- **Purple, violet, indigo-to-pink or neon gradients** (backgrounds, buttons, borders, text) → a flat palette surface; depth from tonal steps (`bg` → `surface`) and spacing.
- **Gradient text** (`background-clip: text`) → solid `text` color; emphasis from weight, size, or one accent-colored word if it truly matters.
- **Glassmorphism** (`backdrop-filter: blur`, translucent panels, frosted nav) → opaque surface with a 1px `border`; sticky nav gets solid `bg` and a bottom border.
- **Glows, colored shadows, `box-shadow` stacks over 2 layers** → no shadow, or one small neutral shadow on floating elements (menus, dialogs).
- **Blobs, orbs, mesh gradients, grain, grid-dot backgrounds, floating shapes, sparkles, confetti, glowing lines** → nothing; type and layout carry the page. Imagery must be real shots or a deliberate render (blender-lane.md).
- **Rounded everything at 16–24px** → one radius token everywhere; 0–6px reads as considered, pills only for tags or toggles.
- **Dark mode as black + neon accent** → charcoal background (not #000), off-white text, a desaturated accent.

## Structure

- **Card soup** (3/6/9 identical boxes with icon, title, two lines) → a divided list, two-column definition layout or numbered sequence; let one item lead.
- **Bento grid by default** → only when items really differ in importance and have real visuals.
- **Every section centered with eyebrow, H2 and subtitle** → left-aligned headings on a shared edge; no eyebrow unless it's real navigation context.
- **Identical full-width bands with alternating backgrounds** → one background; separate with spacing and a hairline rule.
- **Fake logo walls** ("Acme", "Globex") → leave it out, or use labeled placeholders.
- **Fake stats** ("10x faster", "99.9%", "50k+ users") → real numbers from the user, or a clear `TODO` placeholder.
- **Testimonial carousels with stock avatars** → one or two quotes set in type, with name and role; avatar only if a real photo exists.
- **Glowing, scaled-up "Most popular" pricing card** → equal columns; mark the recommended plan with a text label and the accent button.

## Decoration and copy

- **An icon above every heading or feature** → no icon; icons only aid recognition (nav actions, file types, status, labeled icon-only buttons).
- **Emoji in headings, buttons or badges** (✨🚀⚡) → words.
- **"✨ New" pill above the hero** → a plain changelog link if there's real news.
- **Hype copy**: Unlock, Supercharge, Seamless, Revolutionize, Elevate, Next-gen, Game-changer, Effortlessly → what the product does, in one plain sentence.
- **Fragment headings** ("Fast. Simple. Powerful.") → a full sentence making a specific claim.
- **Lorem ipsum** → plausible, specific placeholder copy, marked as placeholder in a comment.

## Motion

- **Fade-up-on-scroll everywhere** → none, or one subtle one on the hero.
- **Hover lift + shadow + scale on cards** → a color or underline change on the interactive element.
- **Animated gradient borders, shimmer, typing effects** → nothing. Always honor `prefers-reduced-motion`.
