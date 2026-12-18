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
    footer:   { label: "Footer",       variants: ["simple", "columns"],                heading: "Footer" }
  };

  var seq = 0;
  LK.uid = function () { seq += 1; return "s" + Date.now().toString(36) + seq; };

  LK.makeSection = function (type) {
    var def = LK.SECTIONS[type];
    return { id: LK.uid(), type: type, variant: def.variants[0], heading: def.heading, notes: "" };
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
})();
