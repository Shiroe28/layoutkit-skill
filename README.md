# layoutkit-skill

An anti-slop UI skill for AI coding agents, a visual layout studio to go with it, and an optional Blender lane for matching 3D renders.

Agents asked for "a landing page" tend to produce the same page every time: centered hero, purple-to-blue gradient, a grid of identical rounded cards with an emoji or icon on each, glass panels, and a pill-shaped "✨ New" badge. layoutkit gives the agent rules that rule those defaults out, and a `design.md` file that records the decisions you made instead.

| Part | Path | What it does |
| --- | --- | --- |
| Skill | [`SKILL.md`](SKILL.md), [`rules/`](rules/) | Drop-in instructions for Claude Code, Codex and other agents. Bans common slop patterns, names a replacement for each one, and adds a review checklist. |
| Studio | [`studio/`](studio/) | A static page with no backend. Arrange sections, tune tokens, save presets, then export `design.md` and a Master Prompt. |
| Blender lane | [`rules/blender-lane.md`](rules/blender-lane.md), [`blender/`](blender/) | Optional. Renders hero visuals and props in the palette and lighting from `design.md`, using headless Blender Python or a Blender MCP connector. |

## Quick start

1. **Design it.** Open `studio/index.html` in a browser (double-clicking the file works; no server needed). Reorder sections, choose a preset, font pairing, density, radius and columns.
2. **Export.** Click **Export design.md** and save the file at your project root. Click **Copy Master Prompt** too.
3. **Build it.** Paste the Master Prompt into your agent. With the skill installed, the agent reads `design.md` and follows `rules/` while it builds.

## Install the skill

**Claude Code**: copy or clone the repo into a skills directory:

```bash
# project-scoped
git clone https://github.com/Shiroe28/layoutkit-skill .claude/skills/layoutkit
# or user-scoped
git clone https://github.com/Shiroe28/layoutkit-skill ~/.claude/skills/layoutkit
```

**Codex / other agents**: put the repo somewhere the agent can read and point it there from `AGENTS.md` (or your agent's equivalent):

```md
For any UI work, follow ./vendor/layoutkit/SKILL.md and the files in ./vendor/layoutkit/rules/.
If ./design.md exists, it is the source of truth for tokens and section order.
```

## Slop check

A small linter with no dependencies flags the most common slop patterns in CSS, HTML, JSX and TSX:

```bash
node scripts/slop-check.mjs src/
```

It catches the patterns a regex can catch: purple/neon gradients, `backdrop-filter` glass, gradient text, stacked glows and emoji used as icons. Everything else is covered by [`rules/review-checklist.md`](rules/review-checklist.md).

## Repository layout

```
SKILL.md                 entry point the agent loads
rules/                   one topic per file, loaded on demand
  slop-blocklist.md      banned patterns, each with its replacement
  layout.md  color.md  typography.md  components.md  imagery.md
  design-md.md           spec for the design.md file the studio exports
  review-checklist.md    pre-ship audit
  blender-lane.md        optional 3D asset lane
studio/                  Visual Layout Studio (static HTML/CSS/JS)
blender/                 reference headless Blender script
examples/                sample design.md
scripts/slop-check.mjs   linter
scripts/token-budget.mjs estimated context cost per task (node scripts/token-budget.mjs)
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Every change starts with an issue and goes through a branch and a pull request. Nothing is committed to `main` directly.

## License

[MIT](LICENSE)
