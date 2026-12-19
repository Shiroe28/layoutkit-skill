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

  function constraints(st) {
    var t = LK.toTokens(st);
    var hasCustom = t.sections.some(function (s) { return s.type === "custom"; });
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
    return "A calm, " + st.density + " layout built on " + preset + ", set in " + p.display +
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
    L.push("## Spacing and grid", "", "- Density: " + t.density + " (unit " + t.space.unit + "px, section gap " + t.space.section + "px)",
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
      "Don't use gradients, glassmorphism, glows, decorative icons, emoji, card grids for features, fake logos or fake statistics, and don't write hype copy (unlock, supercharge, seamless, revolutionize, next-gen).",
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
