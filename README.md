# layoutkit

**Design a website, dashboard or mobile screen in your browser.** Choose the layout, colors and words yourself, then give your AI coding tool one prompt to build it.

**[Open Studio](https://shiroe28.github.io/layoutkit-skill/)** · [Watch the 50-second demo](https://shiroe28.github.io/layoutkit-skill/walkthrough.mp4) · [Install the optional skill](#add-the-skill-to-your-ai-tool)

Studio is free and open source. You can design without an account, an installation or any coding experience.

## Design a page in the studio

Try the café from the demo.

1. **Pick a template.** [Open Studio](https://shiroe28.github.io/layoutkit-skill/) and choose **Restaurant or café**. If you already have a design open, click **Templates** in the top bar.
2. **Make one change.** Double-click the dinner hours under the headline, type your own hours and press **Enter**. Drag sections on the left to reorder them. Use the panel on the right to change colors and fonts.
3. **Copy your design.** Click **Copy Master Prompt** and paste it into Claude Code, Codex, Cursor or another AI coding tool. The prompt includes your text, layout and design settings.

Studio gives you an editable preview. Tell your coding tool what should happen when someone uses it. For example, *“When someone clicks Book a table, open a form for the date, time and number of guests.”*

[![Watch the café walkthrough with sound](docs/images/walkthrough-preview.webp)](https://shiroe28.github.io/layoutkit-skill/walkthrough.mp4)

[Read the walkthrough](docs/promo/README.md) · [Studio controls and shortcuts](studio/README.md) · [Token estimates](#how-many-tokens-does-layoutkit-use) · [Developer tools](#for-developers)

## What can I design?

Choose from nine templates or start with a blank page.

| I want to design… | Choose in **Templates** |
| --- | --- |
| A website | SaaS product, Agency or studio, Restaurant or café, Professional services, Online shop or Personal portfolio |
| A dashboard with charts and tables | Web app dashboard |
| A mobile reservation screen | Table booking |
| A mobile screen with album art and playback controls | Music player |

### Try the mobile templates

![Table booking with time slots and Music player with a floating glass tab bar](docs/images/mobile-templates.webp)

To try the floating bar on either screen, select **Tab bar** on the left and choose **Floating glass (mobile)** under **Variant**. Choose **bottom** for plain text tabs.

<details>
<summary>See the template picker and editing tools</summary>

![Studio template picker with website and app options](docs/images/studio-templates.webp)

![Editing a template with the section list on the left and style controls on the right](docs/images/studio-editing.webp)

</details>

## Questions

**How do I save my work?**

Studio saves your current design in this browser. Before starting another project, click **Export design.md** and then **Download**. To reopen that design, choose **Import JSON or design.md** and select the file.

**Do I need the skill?**

No. The prompt from Studio already includes design instructions. The optional skill gives your AI tool reusable rules for layout, typography, color and app screens. You can also use the skill on its own.

**How do I make another screen match?**

Put the downloaded `design.md` file in your project folder. Ask your AI tool, *“Build a settings screen using the colors, fonts and spacing in design.md.”*

**Can I use Studio offline?**

Yes. [Download the ZIP](https://github.com/Shiroe28/layoutkit-skill/archive/refs/heads/main.zip), unzip it and open `studio/index.html` in your browser. Choose **System UI** for fonts that work offline.

## Add the skill to your AI tool

Choose your tool below. Once you're set up, try *“Use layoutkit to design a café website.”*

<details>
<summary><strong>Claude Code</strong></summary>

In your project folder, run this command.

```bash
git clone https://github.com/Shiroe28/layoutkit-skill .claude/skills/layoutkit
```

For all your projects, use `~/.claude/skills/layoutkit` as the destination instead. On Windows, `~` means your user folder, such as `C:\Users\you`.

**Prefer to skip the terminal?** [Download the ZIP](https://github.com/Shiroe28/layoutkit-skill/archive/refs/heads/main.zip), unzip it and rename the extracted folder to `layoutkit`. Move it inside `.claude/skills/` in your project. Create those folders if needed.

</details>

<details>
<summary><strong>Codex, Cursor and other coding tools</strong></summary>

[Download the ZIP](https://github.com/Shiroe28/layoutkit-skill/archive/refs/heads/main.zip) and unzip it. Copy the extracted folder into your project as `vendor/layoutkit`. Check that `vendor/layoutkit/SKILL.md` exists.

Add these lines to your project's `AGENTS.md` for Codex or your project rules for Cursor. For another tool, use its project instructions file.

```md
For UI work, follow ./vendor/layoutkit/SKILL.md and load only the rule files the task needs.
If ./design.md exists, use it for design settings and section order.
```

</details>

## How it works

- **Copy Master Prompt** gives you one message with the design and instructions for building it.
- **Export design.md** gives you a reusable file with the same design. [See an example](examples/design.md).
- **[The skill](SKILL.md)** tells your coding tool which [rules](rules/) to read for each task and how to [review the result](rules/review-checklist.md).

### How many tokens does layoutkit use?

Tokens are the small pieces of text an AI tool reads and writes. A Studio prompt uses roughly **1,500–2,800 input tokens** depending on the template. You can see an estimate when you export.

We're still working on reducing token usage. The skill asks your tool to load only the rules needed for each task.

<details>
<summary>See estimated token usage by task</summary>

| What your tool reads | Estimated input tokens |
| --- | ---: |
| Skill description | 70 |
| Small UI fix | 1,900 |
| Landing page from scratch | 4,400 |
| App screen or dashboard | 4,500 |
| Build from `design.md` | 4,900 |
| Skill and all rule files | 8,700 |

Each task estimate includes the skill body and relevant rules. The Studio prompt, conversation, project files and generated code are separate. We estimate one token per four characters. Actual counts vary by model. The demo shows estimates from before the music player was added.

</details>

## For developers

Studio uses HTML, CSS and JavaScript with no build step. [Run it locally](studio/README.md#run-it) or browse [the source](studio/).

<details>
<summary>Check a UI and measure token usage</summary>

With [Node.js](https://nodejs.org/) installed, run these commands from the repository root.

```bash
node scripts/slop-check.mjs studio/
node scripts/token-budget.mjs
```

The first flags common design issues such as stacked glows and gradient text. Replace `studio/` with the folder you want to check. The second estimates input tokens by rule file, task and template.

</details>

<details>
<summary>Render a matching 3D image with Blender</summary>

[Blender](https://www.blender.org/) can use the colors and lighting in your exported `design.md`. With Blender on your PATH and the design file in the repository root, run the following command.

```bash
blender -b -P blender/render_hero.py -- --design design.md --out hero.png --engine cycles
```

![Studio displayed on a screen rendered in Blender](docs/images/cover.webp)

[See the Blender options](rules/blender-lane.md)

</details>

[Contributing guide](CONTRIBUTING.md) · [MIT license](LICENSE) · Free to use, change and share, including commercially.
