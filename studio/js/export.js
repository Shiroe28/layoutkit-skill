/* layoutkit studio: design.md, Master Prompt and token (de)serialization. Format spec: rules/design-md.md */
(function () {
  "use strict";
  var LK = (window.LK = window.LK || {});

  /* Element as written to design.md: no studio ids, only the fields that kind uses. */
  function blockToken(b) {
    var o = { kind: b.kind };
    if (b.kind === "heading") { o.level = b.level === 3 ? 3 : 2; o.text = b.text; }
    else if (b.kind === "text") o.text = b.text;
    else if (b.kind === "button") { o.style = b.style === "secondary" ? "secondary" : "primary"; o.text = b.text; }
    else if (b.kind === "image") { o.ratio = b.ratio; o.caption = b.caption; }
    else if (b.kind === "list") o.items = (b.items || []).filter(function (x) { return x.trim(); });
    return o;
  }

  /* One-line, human-readable description of an element for the prose part of design.md. */
  function describeBlock(b) {
    var q = function (t) { return "“" + t + "”"; };
    switch (b.kind) {
      case "heading": return "H" + (b.level === 3 ? 3 : 2) + " " + q(b.text);
      case "text": return "Text " + q(b.text);
      case "button": return (b.style === "secondary" ? "Secondary" : "Primary") + " button " + q(b.text);
      case "image": return "Image " + b.ratio + " (" + b.caption + ")";
      case "list": return "List: " + (b.items || []).filter(function (x) { return x.trim(); }).map(q).join(", ");
      case "divider": return "Divider";
      default: return b.kind;
    }
  }

  LK.toTokens = function (st) {
    var p = LK.PAIRINGS[st.pairing], d = LK.DENSITIES[st.density];
    return {
      layoutkit: 1,
      name: st.name,
      shell: st.shell || "site",
      preset: st.preset,
      color: Object.assign({}, st.colors),
      font: { pairing: st.pairing, display: p.display, body: p.body, scale: p.scale },
      density: st.density,
      space: { unit: d.unit, section: d.section },
      radius: st.radius,
      grid: { columns: st.columns, maxWidth: st.maxWidth, gutter: d.unit * 3 },
      sections: st.sections.map(function (s) {
        var o = { type: s.type, variant: s.variant, heading: s.heading };
        if (s.type === "custom") o.columns = (s.columns || [[]]).map(function (col) { return col.map(blockToken); });
        else if (s.copy && Object.keys(s.copy).length) o.copy = Object.assign({}, s.copy);
        if (s.notes) o.notes = s.notes;
        return o;
      }),
      render: { lighting: st.lighting, material: st.material, background: st.colors.bg, primary: st.colors.accent, secondary: st.colors.text }
    };
  };

  /* Screen structure for app and mobile designs (rules/app-screens.md). */
  function glassBar(st) {
    return st.shell === "mobile" && st.sections.some(function (s) { return s.type === "tabbar" && s.variant === "glass"; });
  }

  function shellConstraints(t) {
    var gap = t.space.unit * 5;
    if (t.shell === "app") return [
      "This is a signed-in web app screen, not a marketing page. Follow `rules/app-screens.md` if the skill is installed.",
      "The `sidebar` section is a fixed 240px left column with a 1px right border; the other sections stack in order in the main area to its right. Below 768px the sidebar becomes a top bar with a menu button.",
      "Sections inside the screen are " + gap + "px apart, not the landing-page section gap. One primary button per screen, in the page header.",
      "Tables and lists need loading, empty and error states. Status is a word, never color alone."
    ];
    if (t.shell === "mobile") return [
      "This is a phone app screen designed at 375px wide, not a website. Follow `rules/app-screens.md` if the skill is installed.",
      glassBar(t) ? "Use a compact top bar. The user requested a floating glass bottom tab bar. Keep its four labels visible, with matching line icons above them and an inset high-contrast pill for the current tab. Float it 16px from the sides and above the bottom safe area. Reserve space below the content." :
      "The page header is a top bar: the screen title on the left and at most one text action on the right. The `tabbar` is fixed to the bottom with always-visible text labels; mark the current tab with weight and a 2px accent rule.",
      "Content scrolls between the top bar and the tab bar in one column. Sections are " + gap + "px apart. List rows are at least 56px tall with 1px dividers, not cards.",
      "Every tap target is at least 44×44px. Lists need loading, empty and error states."
    ];
    return [];
  }

  function constraints(st) {
    var t = LK.toTokens(st);
    var hasCustom = t.sections.some(function (s) { return s.type === "custom"; });
    if (t.shell === "app" || t.shell === "mobile") {
      return shellConstraints(t).concat([
        "Use the seven palette tokens for the UI. No UI gradients. Illustrations and cover art can use their own colors.",
        "The accent (`" + t.color.accent + "`) is for the primary action, the current navigation item and at most one highlight per screen.",
        glassBar(t) ? "Only the glass tab bar may use a translucent surface, thin rim, subtle shadow and 20px backdrop blur. Mark that requested blur with a slop-check-ignore comment. Use a solid surface when blur is unsupported or reduced transparency is requested. No other glass, glows or emoji." :
        "No glassmorphism or backdrop blur, glows, blobs, grain or decorative background shapes. No emoji in UI copy.",
        (glassBar(t) ? "Except for the capsule bar, active tab and circular playback controls, use one radius: " : "Use one radius everywhere: ") + t.radius + "px" + (t.radius === 0 ? " (square corners)" : "") + ". Every spacing value is a multiple of " + t.space.unit + "px.",
        "Build the sections in exactly the order listed, with no additions. Use marked placeholders for content you don't have.",
        "Body text contrast is at least 4.5:1, and every interactive element has a visible focus style.",
        "If you build more screens for this product, reuse this shell, page header and these tokens on every one."
      ]).concat(hasCustom ? ["Custom sections: build the columns at the listed ratio, with exactly the listed elements in that order. Columns stack on phones."] : []);
    }
    return [
      "Use only the seven palette tokens above. No other colors, and no gradients of any kind.",
      "The accent (`" + t.color.accent + "`) is for the primary action and at most one or two highlights per screen.",
      "No glassmorphism or backdrop blur, glows, blobs, grain or decorative background shapes.",
      "Don't build feature sections as grids of identical icon cards. Use the variant listed for each section.",
      "No decorative icons above headings, and no emoji in UI copy.",
      "Use one radius everywhere: " + t.radius + "px" + (t.radius === 0 ? " (square corners)" : "") + ".",
      "Every spacing value is a multiple of " + t.space.unit + "px. Sections are " + t.space.section + "px apart.",
      "Content max width is " + t.grid.maxWidth + "px. Multi-item sections use " + t.grid.columns + " column" + (t.grid.columns > 1 ? "s" : "") + " on wide screens, 2 on tablets and 1 on phones.",
      "Left-align headings and body text. Center only the sections whose variant says `centered`.",
      "Build the sections in exactly the order listed, with no additions. Use marked placeholders for content you don't have.",
      "Body text contrast is at least 4.5:1, and every interactive element has a visible focus style."
    ].concat(hasCustom ? ["Custom sections: build the columns at the listed ratio, with exactly the listed elements in that order. Columns stack on phones, and four-column layouts drop to two on tablets."] : []);
  }

  function directionText(st) {
    var preset = st.preset === "custom" ? "a custom palette" : "the " + LK.PRESETS[st.preset].label + " preset";
    var p = LK.PAIRINGS[st.pairing];
    var kind = st.shell === "app" ? "web app screen" : st.shell === "mobile" ? "phone app screen" : "layout";
    return "A calm, " + st.density + " " + kind + " built on " + preset + ", set in " + p.display +
      (p.display !== p.body ? " for headings and " + p.body + " for body text" : "") +
      ". Hierarchy comes from type size, whitespace and 1px rules, not from color, cards or decoration.";
  }

  LK.toDesignMd = function (st) {
    var t = LK.toTokens(st);
    var L = [];
    L.push("---", "layoutkit: 1", "name: " + JSON.stringify(t.name), "---", "");
    L.push("# Design: " + t.name, "");
    L.push("<!-- layoutkit:tokens:start -->", "```json", JSON.stringify(t, null, 2), "```", "<!-- layoutkit:tokens:end -->", "");
    L.push("## Direction", "", directionText(st), "");
    L.push("## Palette", "", "| Role | Value | Use |", "| --- | --- | --- |");
    var uses = { bg: "Page background", surface: "Offset areas, inputs, media placeholders", text: "Headings and body", muted: "Secondary text, captions", border: "1px dividers and outlines", accent: "Primary action, links, focus ring", accentText: "Text on accent" };
    LK.COLOR_ROLES.forEach(function (r) { L.push("| `" + r[0] + "` | `" + t.color[r[0]] + "` | " + uses[r[0]] + " |"); });
    L.push("");
    L.push("## Typography", "", "- Display: **" + t.font.display + "**", "- Body: **" + t.font.body + "**",
      "- Modular scale: " + t.font.scale + " from a 16px base", "- Headings: line-height 1.1, letter-spacing -0.01em; body: line-height 1.6, max 65ch", "");
    L.push("## Spacing and grid", "", "- Page type: " + LK.SHELLS[t.shell].label + (t.shell === "app" ? " (sidebar shell)" : t.shell === "mobile" ? " (phone screen with top bar and bottom tabs)" : ""), "- Density: " + t.density + " (unit " + t.space.unit + "px, section gap " + t.space.section + "px)",
      "- Max width: " + t.grid.maxWidth + "px, gutter " + t.grid.gutter + "px", "- Columns for multi-item sections: " + t.grid.columns, "- Radius: " + t.radius + "px", "");
    L.push("## Sections", "");
    t.sections.forEach(function (s, i) {
      if (s.type === "custom") {
        L.push((i + 1) + ". **" + s.heading + "** (`custom`, layout `" + s.variant + "`, " + LK.LAYOUTS[s.variant].label + ")");
        s.columns.forEach(function (col, c) {
          L.push("   - Column " + (c + 1) + ": " + (col.length ? col.map(describeBlock).join(" · ") : "empty"));
        });
      } else {
        L.push((i + 1) + ". **" + LK.SECTIONS[s.type].label + "** (`" + s.type + "`, variant `" + s.variant + "`): " + s.heading);
        if (s.type === "player") L.push("   - Square cover art of a sailboat at sunset, title and artist beside a save button, progress from elapsed and duration, then shuffle, previous, pause, next and repeat. Echo the artwork behind the navigation.");
        if (s.type === "booking") L.push("   - Full-width 2:1 illustration of a seaside terrace, then the heading, date and guest pickers, three time options in a row with the middle one selected, and a full-width primary button.");
        if (s.type === "tabbar" && s.variant === "dining") L.push("   - Show calendar, menu, history and profile line icons above the labels.");
        if (s.copy) L.push("   - Copy: " + Object.keys(s.copy).map(function (k) { return "`" + k + "` “" + s.copy[k] + "”"; }).join(" · "));
      }
      if (s.notes) L.push("   - Notes: " + s.notes);
    });
    L.push("");
    L.push("## Constraints", "");
    constraints(st).forEach(function (c) { L.push("- " + c); });
    L.push("");
    L.push("## 3D render", "", "Optional. Used only if 3D assets are requested (see `rules/blender-lane.md`).", "",
      "- Lighting: " + LK.LIGHTING[t.render.lighting], "- Material: " + t.render.material,
      "- Backdrop `" + t.render.background + "`, primary object `" + t.render.primary + "`, secondary `" + t.render.secondary + "`", "");
    return L.join("\n");
  };

  LK.toMasterPrompt = function (st) {
    return [
      "Build the UI described in the design.md below.",
      "",
      "How to work:",
      "1. If the layoutkit skill is available (SKILL.md and rules/), follow it. If it isn't, the Constraints section of design.md carries the essential rules.",
      "2. Save the design.md below at the project root if it isn't there already. It is the source of truth: the JSON block between the layoutkit:tokens markers wins over everything else.",
      "3. Use the project's existing stack. If there is none, use semantic HTML and one CSS file. Map the tokens to CSS custom properties (--lk-bg, --lk-surface, --lk-text, --lk-muted, --lk-border, --lk-accent, --lk-accent-text, --lk-radius, --lk-unit, --lk-section, --lk-max, --lk-gutter, --lk-cols) or to the Tailwind theme.",
      "4. Build the sections in the listed order, using each heading and every `copy` text as written and following each section's notes. Don't add sections. For `custom` sections, build the listed columns and elements exactly, in order.",
      "5. Make it responsive (375px, 768px, 1280px) and accessible: visible focus styles, 44px tap targets, real labels.",
      "6. Before you finish, check the result against every Constraint, and run `node scripts/slop-check.mjs <changed files>` if the skill is installed. Report anything you couldn't follow.",
      "7. If you build more pages or app screens for this project later, reuse the same tokens and constraints for them.",
      "",
      "Don't use gradients, " + (glassBar(st) ? "" : "glassmorphism, ") + "glows, decorative icons, emoji, card grids for features, fake logos or fake statistics, and don't write hype copy (unlock, supercharge, seamless, revolutionize, next-gen).",
      "",
      "=== design.md ===",
      "",
      LK.toDesignMd(st)
    ].join("\n");
  };

  /* Parse a design.md (or raw tokens JSON) back into studio state. Returns null if not recognized. */
  LK.fromTokens = function (t) {
    if (!t || t.layoutkit !== 1 || !t.color || !Array.isArray(t.sections)) return null;
    var st = LK.defaultState();
    st.name = t.name || st.name;
    st.preset = LK.PRESETS[t.preset] ? t.preset : "custom";
    st.shell = LK.SHELLS[t.shell] ? t.shell : "site";
    LK.COLOR_ROLES.forEach(function (r) { if (/^#[0-9a-f]{6}$/i.test(t.color[r[0]] || "")) st.colors[r[0]] = t.color[r[0]].toUpperCase(); });
    if (t.font && LK.PAIRINGS[t.font.pairing]) st.pairing = t.font.pairing;
    if (LK.DENSITIES[t.density]) st.density = t.density;
    if (typeof t.radius === "number") st.radius = Math.max(0, Math.min(24, Math.round(t.radius)));
    if (t.grid) {
      if (t.grid.columns >= 1 && t.grid.columns <= 4) st.columns = t.grid.columns;
      if (LK.MAX_WIDTHS[t.grid.maxWidth]) st.maxWidth = t.grid.maxWidth;
    }
    if (t.render) {
      if (LK.LIGHTING[t.render.lighting]) st.lighting = t.render.lighting;
      if (LK.MATERIALS[t.render.material]) st.material = t.render.material;
    }
    st.sections = t.sections.filter(function (s) { return LK.SECTIONS[s.type]; }).map(function (s) {
      var sec = LK.makeSection(s.type);
      if (LK.SECTIONS[s.type].variants.indexOf(s.variant) >= 0) sec.variant = s.variant;
      if (typeof s.heading === "string") sec.heading = s.heading;
      if (typeof s.notes === "string") sec.notes = s.notes;
      if (s.type === "custom") sec.columns = LK.sanitizeColumns(s.columns, sec.variant);
      else if (LK.sanitizeCopy(s.copy)) sec.copy = LK.sanitizeCopy(s.copy);
      return sec;
    });
    return st;
  };

  LK.parseDesignMd = function (text) {
    var m = /<!--\s*layoutkit:tokens:start\s*-->\s*```(?:json)?\s*([\s\S]*?)```/.exec(text);
    if (!m) return null;
    try { return LK.fromTokens(JSON.parse(m[1])); } catch (e) { return null; }
  };
})();
