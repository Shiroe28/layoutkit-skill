# App screens

For screens people use after they sign in: dashboards, lists, detail views, settings and mobile apps. The tokens, the blocklist and `components.md` still apply. This file replaces the landing-page structure in `layout.md` (hero, section patterns, page order), which doesn't fit a working tool.

## Shells

Pick one per product, and keep it on every screen.

| Shell | Use for | Structure |
| --- | --- | --- |
| **Sidebar** | Web apps with 5+ areas | A fixed 220–260px left column: wordmark, nav links, then account at the bottom. Main area to the right with its own scroll. |
| **Top bar** | Web apps with 2–4 areas | The site nav pattern from `components.md`, but the current area is marked and the primary action is contextual. |
| **Mobile** | Phone apps | A top bar (screen title on the left, at most one text action on the right) and a bottom tab bar with 3–5 labelled tabs. Content scrolls between them. |

- The sidebar and tab bar use `bg` or `surface`, separated from content by a 1px `border`. Only an explicitly selected mobile `tabbar` variant `glass` floats with blur, an active pill and a solid fallback for reduced transparency.
- Mark the current area with weight plus a 2px `accent` rule or text color. Reserve filled pills for the glass variant.
- Below 768px, a sidebar becomes a top bar with a menu button. Don't squeeze it into an icon rail unless the icons already exist in the product.
- Tab labels are always visible. Icons are optional and only from one set the project already uses. Never emoji.

## Screen structure

Every screen starts with a **page header**: H1 with the screen name, one line of context in `muted` (date range, count, owner), and the screen's actions on the right. At most one primary button per screen; the rest are secondary or text links.

Then the content, in this order of preference:

| Content | Pattern |
| --- | --- |
| 2–5 key numbers | **Stats row** from `layout.md`, in one strip with vertical rules. Not a card per number. Show the comparison ("+12% vs last week") in `muted`, not in green and red alone. |
| A trend | **One chart** at full content width, with a plain title stating what it shows. One series in `accent`, comparisons in `muted` or `border`. Label axes; no 3D, gradients or glow. |
| Many records | **Table** (desktop) or **list rows** (mobile). See below. |
| One record | **Detail view**: a definition list (label left, value right) grouped under H2s, with actions in the page header. |
| Settings | **Form groups**: a two-column row per group (title and one-line explanation left, fields right), separated by 1px rules, with one Save per group or per page. |

Dashboards show what needs action first (overdue, waiting for approval, errors), then trends, then history. If nothing needs action, say so in one line.

## Tables and list rows

- Tables follow `components.md`. Add a toolbar above the table (search, filters, one action) and pagination or "Load more" below it.
- Status is a word ("Approved", "Overdue"), optionally with a small dot in a status color. Don't make the badge carry meaning through color alone.
- Row actions sit at the end of the row or in a menu. The whole row can open the record.
- List rows on mobile: title, one line of meta in `muted`, and a trailing value or chevron. Minimum 56px tall, 1px dividers, no card per row.

## States

Every screen and table needs **loading**, **empty** and **error** states.

- Loading: skeleton blocks in `surface` with the real layout's shape, or a single line of text. No spinner in the middle of a blank screen for more than a second.
- Empty: one sentence saying what will appear here and one action that creates the first item. Left-aligned in the content area.
- Error: what went wrong in plain words, and a retry action.

## Density

Apps are read repeatedly, so they can be denser than landing pages: use the `compact` or `comfortable` spacing unit, body text 14–16px, and table rows 40–48px. Keep 44px tap targets on touch screens. Section gaps inside a screen are 3–5 units, not the landing-page `space.section`.

## Several screens

When a project has more than one screen or page, every screen uses the same tokens, shell, page header and button rules. If a `design.md` exists, its tokens apply to every screen, even screens it doesn't list.
