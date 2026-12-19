/* layoutkit studio: static data (presets, fonts, section catalog). Classic script so file:// works. */
(function () {
  "use strict";
  var LK = (window.LK = window.LK || {});

  LK.PRESETS = {
    editorial: { label: "Editorial", lighting: "soft-studio", colors: { bg: "#F7F4EE", surface: "#EFEBE3", text: "#1C1A17", muted: "#6B655C", border: "#DDD6CA", accent: "#B4532A", accentText: "#FFFFFF" } },
    swiss:     { label: "Swiss",     lighting: "high-key",    colors: { bg: "#FFFFFF", surface: "#F4F4F4", text: "#111111", muted: "#5E5E5E", border: "#E2E2E2", accent: "#D7261E", accentText: "#FFFFFF" } },
    product:   { label: "Product",   lighting: "high-key",    colors: { bg: "#FBFBFA", surface: "#F2F3F5", text: "#17191C", muted: "#5F6670", border: "#E3E5E8", accent: "#2453C7", accentText: "#FFFFFF" } },
    earth:     { label: "Earth",     lighting: "soft-studio", colors: { bg: "#F3F1EA", surface: "#E9E6DC", text: "#22251F", muted: "#63675C", border: "#D8D4C6", accent: "#4F6B3A", accentText: "#FFFFFF" } },
    charcoal:  { label: "Charcoal",  lighting: "low-key",     colors: { bg: "#17181A", surface: "#202124", text: "#ECEAE5", muted: "#A09D96", border: "#2E3033", accent: "#D9A65B", accentText: "#17181A" } }
  };

  LK.COLOR_ROLES = [
    ["bg", "Background"], ["surface", "Surface"], ["text", "Text"], ["muted", "Muted"],
    ["border", "Border"], ["accent", "Accent"], ["accentText", "On accent"]
  ];

  LK.PAIRINGS = {
    "newsreader-inter":    { label: "Newsreader / Inter",       display: "Newsreader",    body: "Inter",         scale: 1.333, displayWeight: 400, google: "family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Inter:wght@400;600" },
    "intertight-inter":    { label: "Inter Tight / Inter",      display: "Inter Tight",   body: "Inter",         scale: 1.25,  displayWeight: 600, google: "family=Inter+Tight:wght@500;600&family=Inter:wght@400;600" },
    "plex":                { label: "IBM Plex Sans",            display: "IBM Plex Sans", body: "IBM Plex Sans", scale: 1.25,  displayWeight: 500, google: "family=IBM+Plex+Sans:wght@400;500;600" },
    "fraunces-sourcesans": { label: "Fraunces / Source Sans 3", display: "Fraunces",      body: "Source Sans 3", scale: 1.333, displayWeight: 400, google: "family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Source+Sans+3:wght@400;600" },
    "system":              { label: "System UI (no web fonts)", display: "system-ui",     body: "system-ui",     scale: 1.25,  displayWeight: 600, google: "" }
  };

  LK.DENSITIES = {
    compact:     { label: "Compact",     unit: 6,  section: 64 },
    comfortable: { label: "Comfortable", unit: 8,  section: 96 },
    spacious:    { label: "Spacious",    unit: 10, section: 128 }
  };

  LK.MAX_WIDTHS = { 960: "Narrow · 960", 1120: "Default · 1120", 1280: "Wide · 1280" };

  LK.LIGHTING = { "soft-studio": "Soft studio", "high-key": "High key", "low-key": "Low key" };
  LK.MATERIALS = { matte: "Matte", satin: "Satin" };

  /* Section catalog: label, variants, default heading. Mirrors rules/design-md.md. */
  LK.SECTIONS = {
    nav:      { label: "Navigation",   variants: ["simple"],                           heading: "Northwind" },
    hero:     { label: "Hero",         variants: ["split", "left", "centered"],        heading: "Invoices that reconcile themselves before month-end" },
    proof:    { label: "Proof strip",  variants: ["row"],                              heading: "Used by finance teams at" },
    features: { label: "Features",     variants: ["list", "two-column", "numbered"],   heading: "What changes on day one" },
    split:    { label: "Feature detail", variants: ["media-right", "media-left"],      heading: "Every payment matched to its invoice, with the reasoning shown" },
    stats:    { label: "Stats",        variants: ["row"],                              heading: "In numbers" },
    gallery:  { label: "Gallery",      variants: ["grid"],                             heading: "Inside the product" },
    quote:    { label: "Quote",        variants: ["large"],                            heading: "Customer quote" },
    pricing:  { label: "Pricing",      variants: ["columns"],                          heading: "Pricing" },
    faq:      { label: "FAQ",          variants: ["list"],                             heading: "Questions" },
    cta:      { label: "Closing CTA",  variants: ["left", "centered"],                 heading: "Close your books two days sooner" },
    footer:   { label: "Footer",       variants: ["simple", "columns"],                heading: "Footer" },
    custom:   { label: "Custom section", variants: ["1", "1:1", "2:1", "1:2", "1:1:1", "1:1:1:1"], heading: "Custom section" }
  };

  /* Column layouts for custom sections. The variant string is the column ratio. */
  LK.LAYOUTS = {
    "1":       { label: "1 column" },
    "1:1":     { label: "2 columns" },
    "2:1":     { label: "2 columns, wide left" },
    "1:2":     { label: "2 columns, wide right" },
    "1:1:1":   { label: "3 columns" },
    "1:1:1:1": { label: "4 columns" }
  };
  LK.layoutCols = function (layout) { return String(layout).split(":").length; };

  /* Elements that can be placed in custom section columns. */
  LK.BLOCKS = {
    heading: { label: "Heading", make: function () { return { text: "A heading that makes a specific claim", level: 2 }; } },
    text:    { label: "Text",    make: function () { return { text: "One or two sentences that explain the point in plain words. Replace with your own copy." }; } },
    button:  { label: "Button",  make: function () { return { text: "Start free trial", style: "primary" }; } },
    image:   { label: "Image",   make: function () { return { caption: "Product screenshot", ratio: "4:3" }; } },
    list:    { label: "List",    make: function () { return { items: ["First point", "Second point", "Third point"] }; } },
    divider: { label: "Divider", make: function () { return {}; } }
  };
  LK.RATIOS = ["16:9", "4:3", "1:1", "3:4"];

  LK.makeBlock = function (kind) {
    return Object.assign({ id: LK.uid(), kind: kind }, LK.BLOCKS[kind].make());
  };

  /* A custom section with starter content in every column, so it's visible as soon as it lands. */
  LK.makeCustomSection = function (layout, blocks) {
    var sec = LK.makeSection("custom");
    sec.variant = LK.LAYOUTS[layout] ? layout : "1";
    var n = LK.layoutCols(sec.variant);
    sec.columns = [];
    for (var i = 0; i < n; i++) {
      if (blocks) { sec.columns.push(i === 0 ? blocks : []); continue; }
      var h = LK.makeBlock("heading");
      if (n > 1) { h.level = 3; h.text = "Column heading"; }
      sec.columns.push([h, LK.makeBlock("text")]);
    }
    return sec;
  };

  /* Change a custom section's layout, keeping every block: extra columns fold into the last kept one. */
  LK.setLayout = function (sec, layout) {
    var n = LK.layoutCols(layout), cols = sec.columns || [[]];
    while (cols.length > n) { var extra = cols.pop(); cols[cols.length - 1] = cols[cols.length - 1].concat(extra); }
    while (cols.length < n) cols.push([]);
    sec.columns = cols;
    sec.variant = layout;
  };

  var seq = 0;
  LK.uid = function () { seq += 1; return "s" + Date.now().toString(36) + seq; };

  LK.makeSection = function (type) {
    var def = LK.SECTIONS[type];
    var sec = { id: LK.uid(), type: type, variant: def.variants[0], heading: def.heading, notes: "" };
    if (type === "custom") sec.columns = [[]];
    return sec;
  };

  /* Validate a block that came from storage or a file. Returns null if unusable. */
  LK.sanitizeBlock = function (b) {
    if (!b || !LK.BLOCKS[b.kind]) return null;
    var out = LK.makeBlock(b.kind);
    var str = function (v, max) { return typeof v === "string" ? v.slice(0, max) : null; };
    if (str(b.text, 500) !== null) out.text = str(b.text, 500);
    if (b.kind === "heading") out.level = b.level === 3 ? 3 : 2;
    if (b.kind === "button") out.style = b.style === "secondary" ? "secondary" : "primary";
    if (b.kind === "image") {
      if (str(b.caption, 200) !== null) out.caption = str(b.caption, 200);
      if (LK.RATIOS.indexOf(b.ratio) >= 0) out.ratio = b.ratio;
    }
    if (b.kind === "list" && Array.isArray(b.items)) {
      out.items = b.items.filter(function (x) { return typeof x === "string"; }).slice(0, 30).map(function (x) { return x.slice(0, 300); });
      if (!out.items.length) out.items = [""];
    }
    return out;
  };

  /* Columns for a custom section, padded or folded to match the layout. */
  LK.sanitizeColumns = function (columns, layout) {
    var sec = { columns: (Array.isArray(columns) ? columns : [[]]).map(function (col) {
      return (Array.isArray(col) ? col : []).map(LK.sanitizeBlock).filter(Boolean);
    }) };
    if (!sec.columns.length) sec.columns = [[]];
    LK.setLayout(sec, layout);
    return sec.columns;
  };

  /* Deep copy of a section with fresh ids (for duplicating). */
  LK.cloneSection = function (sec) {
    var copy = JSON.parse(JSON.stringify(sec));
    copy.id = LK.uid();
    (copy.columns || []).forEach(function (col) { col.forEach(function (b) { b.id = LK.uid(); }); });
    return copy;
  };

  LK.defaultState = function () {
    return {
      version: 1,
      name: "Untitled project",
      preset: "editorial",
      colors: Object.assign({}, LK.PRESETS.editorial.colors),
      pairing: "newsreader-inter",
      density: "comfortable",
      radius: 4,
      columns: 3,
      maxWidth: 1120,
      lighting: "soft-studio",
      material: "matte",
      sections: ["nav", "hero", "features", "split", "quote", "cta", "footer"].map(LK.makeSection)
    };
  };

  /* Section copy from storage or a file: short string values under simple keys like "f1.title". */
  LK.sanitizeCopy = function (c) {
    if (!c || typeof c !== "object" || Array.isArray(c)) return null;
    var out = {}, n = 0;
    Object.keys(c).forEach(function (k) {
      if (n < 80 && /^[a-z0-9.]{1,40}$/i.test(k) && typeof c[k] === "string" && c[k].trim()) { out[k] = c[k].slice(0, 500); n++; }
    });
    return n ? out : null;
  };

})();
