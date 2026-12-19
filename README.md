# layoutkit

![The layoutkit studio on a screen, rendered in Blender](docs/images/cover.webp)

**Design your website in your browser, then let your AI coding tool build exactly that, without the generic "AI look".**

Free and open source. No account and no install needed to try it.

[![The 45-second layoutkit walkthrough. Click to watch it with sound.](docs/images/walkthrough-preview.webp)](https://shiroe28.github.io/layoutkit-skill/walkthrough.mp4)

**[Open the studio](https://shiroe28.github.io/layoutkit-skill/)** · [Watch the walkthrough with sound](https://shiroe28.github.io/layoutkit-skill/walkthrough.mp4) · [Read the video steps](docs/promo/README.md)

## Why it exists

Ask an AI tool such as Claude Code, Codex or Cursor for "a landing page" and you tend to get the same page every time: a purple gradient, a grid of identical boxes with an icon in each, see-through "glass" panels and a "✨ New" badge.

layoutkit has two parts that fix this. Each one works on its own.

| | What it is | Who it's for |
| --- | --- | --- |
| **The studio** | A design tool in your browser. Pick a website, web app or mobile app template, change the words and colors, then copy your design as one prompt. | Anyone. No coding needed. |
| **The skill** | Design rules your AI coding tool reads before it writes any code, so it avoids the generic look on every project: landing pages, dashboards, settings screens and mobile apps. | People who use Claude Code, Codex, Cursor or similar tools. |

## Pick your path

- **I want to design a page and don't code** → [Design a page in the studio](#design-a-page-in-the-studio)
- **I use an AI coding tool** → [Add the skill to your AI tool](#add-the-skill-to-your-ai-tool), and optionally design in the studio first
- **I'm a developer and want the details** → [How it works](#how-it-works) and [For developers](#for-developers)

## Design a page in the studio

About 2 minutes. Nothing to install.

1. **Open the studio** at **[shiroe28.github.io/layoutkit-skill](https://shiroe28.github.io/layoutkit-skill/)**.
2. **Pick a template.** Choose the one closest to what you're making.
   - **Websites:** SaaS product, agency or studio, restaurant or café, professional services, online shop, personal portfolio, or a blank page.
   - **Apps:** a web app dashboard (sidebar, key numbers, chart, table) or a mobile app (top bar, lists, bottom tabs).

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

<details>
<summary>Use the studio offline</summary>

Click the green **Code** button on this page, then **Download ZIP**. Unzip it, open the `studio` folder and double-click `index.html`.

</details>

## Add the skill to your AI tool

The Master Prompt already carries the most important rules. Installing the skill gives your AI tool all of them, and it uses them for every design task, not only pages from the studio.

Once it's installed, you can simply ask: *"Use layoutkit to design a café website."*

### Claude Code

Open a terminal in your project folder and run:

```bash
git clone https://github.com/Shiroe28/layoutkit-skill .claude/skills/layoutkit
```

To use it in every project instead of just one, put it in `~/.claude/skills/layoutkit`. On Windows, `~` is your user folder, for example `C:\Users\you`.

<details>
<summary>No terminal? Install it by hand</summary>

1. Download the ZIP (green **Code** button, then **Download ZIP**) and unzip it.
2. In your project folder, create a folder called `.claude`, and inside it a folder called `skills`.
3. Move the unzipped folder into `skills` and rename it to `layoutkit`.

Folders whose names start with a dot can be hidden. Turn on "show hidden files" if you can't see `.claude`.

</details>

### Codex, Cursor and other tools

Copy the layoutkit folder into your project, for example as `vendor/layoutkit`. Then add these two lines to the file your tool reads its instructions from (`AGENTS.md` for Codex, the rules file for Cursor):

```md
For any UI work, follow ./vendor/layoutkit/SKILL.md and the files in ./vendor/layoutkit/rules/.
If ./design.md exists, it is the source of truth for tokens and section order.
```

## Questions

**Do I need the skill to use the studio?**
No. The studio works on its own, and its Master Prompt includes the key rules. The skill improves results and covers every design task, not only one page.

**Do I need to know how to code?**
Not to design. You need an AI coding tool to turn the design into a working website.

**Is it only for landing pages?**
No. The studio has web app and mobile app templates, and **Page type** (Site, Web app or Mobile) switches any design between them. The skill also has rules for app screens: dashboards, tables, settings and mobile apps. Your design.md keeps working after the landing page too. Ask your AI tool to build any other page or screen "using design.md" and it reuses the same colors, fonts and spacing.

**Which AI tools does it work with?**
The setup steps above cover Claude Code, Codex and Cursor. Any tool that accepts a pasted prompt can use the Master Prompt.

**Is it really free?**
Yes. It's open source under the MIT license, so you can use it in commercial work too.

**Where does my design go?**
Nowhere. It stays in your browser until you copy or export it.

## How it works

```
studio (your design)  →  design.md  →  AI tool + layoutkit rules  →  your website
```

- **design.md** is the file the studio exports (**Export design.md**). It lists your colors, fonts, spacing and sections, plus any text you wrote. Save it in your project's main folder and your AI tool treats it as the plan.
- **The Master Prompt** is a ready-to-paste message that includes design.md and tells the tool how to use it.
- **The rules** in [`rules/`](rules/) cover layout, app screens, color, type, buttons and forms, images, and a checklist the tool runs before it says it's done.

### How much it costs your AI tool

AI tools read text in small pieces called tokens (roughly 4 characters each), and every tool has a limit on how many it can keep in mind at once. layoutkit is built to use as few as possible: the tool loads only the rule files a task needs, and each rule is written once.

| What the tool reads | About how many tokens |
| --- | ---: |
| The one-line skill description (always loaded) | 70 |
| A small UI fix (skill + banned list + checklist) | 1,900 |
| A landing page from scratch (plus layout, color, type, components, images) | 4,400 |
| An app screen or dashboard (plus app screens, components, color, type) | 4,400 |
| Building from your design.md (plus the design.md rules) | 4,500 |
| A Master Prompt from the studio | 1,500–2,800, depending on the template |

For comparison, today's coding tools can hold hundreds of thousands of tokens, so a whole landing page with layoutkit uses a few percent of that. These are estimates; run `node scripts/token-budget.mjs` for the current numbers per file and per template. The studio also shows the estimate when you export.

### Optional: matching 3D images with Blender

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
  layout.md  app-screens.md  color.md  typography.md  components.md  imagery.md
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
