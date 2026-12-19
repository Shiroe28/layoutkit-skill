# layoutkit

![The layoutkit studio on a screen, rendered in Blender](docs/images/cover.webp)

**Design your website in your browser, then let your AI coding tool build exactly that, without the generic "AI look".**

Ask an AI tool such as Claude Code, Codex or Cursor for "a landing page" and you tend to get the same page every time: a purple gradient, a grid of identical boxes with an icon in each, see-through "glass" panels and a "✨ New" badge. layoutkit fixes that in two ways:

1. **The studio** is a design tool that runs in your browser. Pick a template for your kind of business, change the words and colors, and export your design as a file.
2. **The skill** is a set of design rules your AI tool reads before it writes any code. It builds what you designed, and it steers away from the generic look.

You can use either part on its own, but they work best together. Everything is free and open source.

[![The 45-second layoutkit walkthrough. Click to watch it with sound.](docs/images/walkthrough-preview.webp)](https://shiroe28.github.io/layoutkit-skill/walkthrough.mp4)

**[Open the studio in your browser](https://shiroe28.github.io/layoutkit-skill/)** · [Watch the walkthrough with sound](https://shiroe28.github.io/layoutkit-skill/walkthrough.mp4) · [Read the steps and token estimates](docs/promo/README.md).

## Try the studio (about 2 minutes)

You don't need to install anything or create an account.

1. **Open the studio.** Go to **[shiroe28.github.io/layoutkit-skill](https://shiroe28.github.io/layoutkit-skill/)**.

   To use it offline instead, click the green **Code** button on this page, then **Download ZIP**. Unzip it, open the `studio` folder and double-click `index.html`.
2. **Pick a template.** Choose the one closest to what you're making: SaaS product, agency or studio, restaurant or café, professional services, online shop, personal portfolio, or a blank page.

   ![The template picker in the layoutkit studio](docs/images/studio-templates.webp)

3. **Make it yours.**
   - **Change any text:** double-click it, type, then press Enter.
   - **Change the look:** use the panel on the right for colors, fonts, spacing and rounded corners.
   - **Change the order:** drag sections up or down in the list on the left, or add new ones from **Add to page**.
   - **See it bigger:** press **Focus** to hide the side panels.
   - **Undo a mistake:** press Ctrl+Z (Cmd+Z on a Mac).

   ![Editing a template in the layoutkit studio](docs/images/studio-editing.webp)

4. **Hand it to your AI tool.** Click **Copy Master Prompt** and paste it into Claude Code, Codex, Cursor or a similar tool. The prompt contains your whole design, so the tool can build the page from it.

Your work saves in your browser as you go, so closing the tab is safe. The studio never sends your design anywhere. The only thing it loads from the internet is the font you choose, from Google Fonts.

## Give your AI tool the rules

The Master Prompt already carries the most important rules. Installing the full skill gives your AI tool all of them, and it uses them for every UI task, not just this one.

### Claude Code

Claude Code reads "skills" from a folder called `.claude/skills` inside your project.

- **If you use the terminal:** open it in your project folder and run:

  ```bash
  git clone https://github.com/Shiroe28/layoutkit-skill .claude/skills/layoutkit
  ```

- **If you don't:** in your project folder, create a folder called `.claude`, then a folder called `skills` inside it. Move the unzipped layoutkit folder in there and rename it to `layoutkit`. Folders whose names start with a dot can be hidden; turn on "show hidden files" if you can't see it.

To use it in every project instead of just one, put it in `~/.claude/skills/layoutkit`. On Windows, `~` is your user folder, for example `C:\Users\you`.

### Codex, Cursor and other tools

Copy the layoutkit folder into your project (for example as `vendor/layoutkit`). Then add these two lines to the file your tool reads its instructions from (`AGENTS.md` for Codex, the rules file for Cursor):

```md
For any UI work, follow ./vendor/layoutkit/SKILL.md and the files in ./vendor/layoutkit/rules/.
If ./design.md exists, it is the source of truth for tokens and section order.
```

## How the pieces fit

```
studio (your design)  →  design.md  →  AI tool + layoutkit rules  →  your website
```

- **design.md** is the file the studio exports (**Export design.md**). It lists your colors, fonts, spacing and sections, plus any text you wrote. Save it in your project's main folder and your AI tool treats it as the plan.
- **The Master Prompt** is a ready-to-paste message that includes design.md and tells the tool how to use it.
- **The rules** in [`rules/`](rules/) cover layout, color, type, buttons and forms, images, and a checklist the tool runs before it says it's done.

## How much it costs your AI tool

AI tools read text in small pieces called tokens (roughly 4 characters each), and every tool has a limit on how many it can keep in mind at once. layoutkit is built to use as few as possible: the tool loads only the rule files a task needs, and each rule is written once.

| What the tool reads | About how many tokens |
| --- | ---: |
| The one-line skill description (always loaded) | 70 |
| A small UI fix (skill + banned list + checklist) | 1,800 |
| A landing page from scratch (plus layout, color, type, components, images) | 4,300 |
| Building from your design.md (plus the design.md rules) | 4,300 |
| A Master Prompt from the studio | 1,500–2,700, depending on the template |

For comparison, today's coding tools can hold hundreds of thousands of tokens, so a whole landing page with layoutkit uses a few percent of that. These are estimates; run `node scripts/token-budget.mjs` for the current numbers per file and per template. The studio also shows the estimate when you export.

## Optional: matching 3D images with Blender

If you want 3D hero images, layoutkit can render them in [Blender](https://www.blender.org/) (free 3D software) using the colors and lighting from your design.md, so they look made for your page. The cover image at the top of this page was made this way, with the real studio on the screen. The template sample art in the studio came from the same script.

```bash
blender -b -P blender/render_hero.py -- --design design.md --out hero.png --engine cycles
```

Your AI tool can run this for you. See [`rules/blender-lane.md`](rules/blender-lane.md) for the options and for driving Blender through a Blender MCP connector from Claude.

## For developers

### Slop check

A small script that needs only [Node.js](https://nodejs.org/), with no extra packages. It flags the most common generic patterns in CSS, HTML, JSX and TSX: purple or neon gradients, glass blur, gradient text, stacked glows and emoji used as icons.

```bash
node scripts/slop-check.mjs src/
```

It runs on every pull request to this repo. Anything a script can't catch is covered by [`rules/review-checklist.md`](rules/review-checklist.md).

### Token budget

Every rule file an agent loads uses part of its context. This prints the estimated cost per file and per typical task, so changes to the rules can be compared:

```bash
node scripts/token-budget.mjs
```

### What's in the repo

```
SKILL.md                 entry point the agent loads
rules/                   one topic per file, loaded only when needed
  slop-blocklist.md      banned patterns, each with its replacement
  layout.md  color.md  typography.md  components.md  imagery.md
  design-md.md           spec for the design.md file the studio exports
  review-checklist.md    pre-ship audit
  blender-lane.md        optional 3D asset lane
studio/                  the studio (plain HTML, CSS and JavaScript; no build step)
blender/                 Blender render script
examples/                a sample design.md
docs/images/             README images and the script that renders the cover
scripts/slop-check.mjs   linter
scripts/token-budget.mjs context cost per task
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Every change starts with an issue and goes through a branch and a pull request. Nothing is committed to `main` directly.

## License

[MIT](LICENSE): free to use, change and share, including in commercial work.
