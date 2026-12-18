# Typography

## Pairings

Use one pairing. These match the studio.

| Pairing id | Display | Body | Feel |
| --- | --- | --- | --- |
| `newsreader-inter` | Newsreader | Inter | Editorial, literate |
| `intertight-inter` | Inter Tight | Inter | Swiss, neutral, product |
| `plex` | IBM Plex Sans | IBM Plex Sans | Technical, documentation |
| `fraunces-sourcesans` | Fraunces | Source Sans 3 | Warm, crafted |
| `system` | system-ui | system-ui | Fast, native, no web fonts |

Load at most two families and four weights in total. Use `font-display: swap`.

## Scale

- Base size is 16–18px. Use a modular ratio of 1.2 (compact UI) to 1.333 (editorial): roughly `14 · 16 · 20 · 25 · 31 · 39 · 49` at 1.25.
- The H1 is the biggest thing on the page and appears once. H2s are clearly smaller. If you need a badge to show which heading matters, the scale is wrong.
- Display headings get `letter-spacing: -0.01em` to `-0.02em` and `line-height: 1.1`. Body copy gets `line-height: 1.5–1.65`.
- Use `font-variant-numeric: tabular-nums` for stats, prices and tables.
- `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs.

## Weight and emphasis

- Two weights cover most work: regular (400) and semibold (600). Display headings can be lighter (300–400) in serif pairings.
- Emphasize with weight or size. Don't reach for color, all-caps and letter-spacing together.
- All-caps only for short labels (≤ 3 words), at `0.75rem` with `letter-spacing: 0.06em`.

## Copy

- Headlines are full sentences that make a specific claim. "Invoices that reconcile themselves" beats "Fast. Simple. Powerful."
- One idea per paragraph, 1–3 sentences in marketing sections.
- Buttons are verbs: "Start a project", "Download the CLI". Not "Get started" on every button.
- See the banned word list in `slop-blocklist.md`.
