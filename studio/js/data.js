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
    compact:     { label: "Compact",     unit: 6,  section: 60 },
    comfortable: { label: "Comfortable", unit: 8,  section: 96 },
    spacious:    { label: "Spacious",    unit: 10, section: 130 }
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
    custom:   { label: "Custom section", variants: ["1", "1:1", "2:1", "1:2", "1:1:1", "1:1:1:1"], heading: "Custom section" },
    /* App screens (rules/app-screens.md) */
    sidebar:  { label: "Sidebar",      variants: ["left"],                             heading: "Tally",            app: true },
    appbar:   { label: "Page header",  variants: ["title", "compact"],                 heading: "This week",        app: true },
    chart:    { label: "Chart",        variants: ["bars"],                             heading: "Hours by day",     app: true },
    table:    { label: "Table",        variants: ["rows"],                             heading: "Recent entries",   app: true },
    items:    { label: "List rows",    variants: ["rows"],                             heading: "Upcoming",         app: true },
    player:   { label: "Music player", variants: ["album"], heading: "Afterglow", app: true },
    booking:  { label: "Reservation", variants: ["terrace"], heading: "Reserve a table", app: true },
    form:     { label: "Settings form", variants: ["two-column", "stacked"],           heading: "Profile",          app: true },
    empty:    { label: "Empty state",  variants: ["left", "centered"],                 heading: "No reports yet",   app: true },
    tabbar:   { label: "Tab bar",      variants: ["bottom", "dining", "glass"],                           heading: "Tabs",             app: true }
  };

  /* What the page is: a marketing site, a signed-in web app, or a phone app. Sets the preview frame. */
  LK.SHELLS = {
    site:   { label: "Website",    short: "Site" },
    app:    { label: "Web app",    short: "Web app" },
    mobile: { label: "Mobile app", short: "Mobile" }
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
      shell: "site",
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

  /* Sample art from a template: preview-only, never exported. */
  LK.sanitizeArt = function (a) {
    return a && typeof a.src === "string" && /^assets\/templates\/[a-z0-9-]+\.webp$/.test(a.src) && LK.PRESETS[a.preset] ? { src: a.src, preset: a.preset } : null;
  };

  /* Starter templates: a full design per business type. Every text stays editable on the canvas. */
  function S(type, variant, heading, copy, art) { return { type: type, variant: variant, heading: heading, copy: copy || null, art: art || null }; }
  LK.TEMPLATES = {
    saas: {
      label: "SaaS product", blurb: "Software sold by subscription: product shot, pricing, FAQ.",
      name: "Tally", preset: "product", pairing: "intertight-inter", density: "comfortable", radius: 6, columns: 3,
      sections: [
        S("nav", "simple", "Tally", { link1: "Product", link2: "Pricing", link3: "Integrations", link4: "Docs", action: "Start a free trial" }),
        S("hero", "split", "Timesheets that fill themselves in from your calendar", { lead: "Tally reads your calendar and project tools, drafts each day's timesheet, and asks you only about the gaps.", primary: "Start a free trial", secondary: "See a sample week", media: "Timesheet view, 4:3" }, "saas-hero"),
        S("proof", "row", "Used by studios and consultancies"),
        S("features", "list", "What changes in the first week", { "f1.title": "Drafted, not typed", "f1.body": "Meetings, commits and tickets become time entries. You confirm instead of recalling.", "f2.title": "Gaps flagged daily", "f2.body": "Unlogged hours show up the same afternoon, not at invoice time.", "f3.title": "Billable by default", "f3.body": "Entries inherit the client and rate from the project, so invoices need no cleanup." }),
        S("split", "media-right", "Approve a whole team's week in one pass", { body: "Managers see every timesheet side by side, with changes since the last review highlighted. Approve, comment or send one back without leaving the page.", link: "How approvals work →", media: "Approval queue, 4:3" }),
        S("pricing", "columns", "Pricing", { "p1.name": "Solo", "p1.price": "$9", "p1.desc": "One person, unlimited projects and clients.", "p2.name": "Team", "p2.price": "$12", "p2.period": "/person/month", "p2.desc": "Approvals, rates per role and team reports.", "p3.name": "Company", "p3.price": "Custom", "p3.desc": "SSO, audit log and invoicing integrations." }),
        S("faq", "list", "Questions", { q1: "Does Tally see the content of my meetings?", a1: "No. It reads titles, times and attendees, never notes or recordings.", q2: "Which tools does it connect to?", a2: "Google and Outlook calendars, GitHub, Jira and Linear. More are listed in the docs.", q3: "Can I try it with my team?", a3: "Yes. The trial covers up to ten people for 14 days." }),
        S("cta", "left", "Get your Fridays back", { body: "Connect a calendar and see tomorrow's timesheet drafted for you.", primary: "Start a free trial" }),
        S("footer", "columns", "Footer", { brand: "Tally", tagline: "Time tracking for client work.", "c1.title": "Product", "c1.l1": "Timesheets", "c1.l2": "Approvals", "c1.l3": "Pricing", "c1.l4": "Changelog", "c2.title": "Company", "c2.l1": "About", "c2.l2": "Customers", "c2.l3": "Careers", "c3.title": "Help", "c3.l1": "Docs", "c3.l2": "Integrations", "c3.l3": "Status" })
      ]
    },
    agency: {
      label: "Agency or studio", blurb: "Creative or dev studio: work first, then services and a quote.",
      name: "Field Office", preset: "swiss", pairing: "intertight-inter", density: "comfortable", radius: 0, columns: 3,
      sections: [
        S("nav", "simple", "Field Office", { link1: "Work", link2: "Services", link3: "Studio", link4: "Journal", action: "Start a project" }),
        S("hero", "left", "We design and build websites for companies that make physical things", { lead: "A six-person studio in Rotterdam. We handle the brand, the site and the CMS your team will actually use.", primary: "Start a project", secondary: "See the work", media: "Featured project, 16:9" }, "agency-hero"),
        S("gallery", "grid", "Selected work", { img1: "Project one", img2: "Project two", img3: "Project three", img4: "Project four", img5: "Project five", img6: "Project six" }),
        S("features", "two-column", "What we do", { "f1.title": "Brand identity", "f1.body": "Name, logo, type and color, delivered as a system your team can extend.", "f2.title": "Websites", "f2.body": "Designed and built in-house, on a CMS chosen for who will edit it.", "f3.title": "Product photography", "f3.body": "Art direction and shoots so the site shows the real thing." }),
        S("quote", "large", "Client quote", { quote: "“They asked better questions about our product than our own sales team does.”", name: "Client name", role: "Role, Company" }),
        S("cta", "left", "Tell us what you're making", { body: "We take on four projects a quarter. Reply time is two working days.", primary: "Start a project" }),
        S("footer", "simple", "Footer", { legal: "© 2026 Field Office", l1: "Instagram", l2: "LinkedIn", l3: "Email" })
      ]
    },
    restaurant: {
      label: "Restaurant or café", blurb: "Menu highlights, the room, private dining and bookings.",
      name: "Juniper", preset: "earth", pairing: "fraunces-sourcesans", density: "spacious", radius: 2, columns: 3,
      sections: [
        S("nav", "simple", "Juniper", { link1: "Menu", link2: "Private dining", link3: "Visit", link4: "Gift cards", action: "Book a table" }),
        S("hero", "split", "A neighborhood kitchen cooking what the farm sends that week", { lead: "Dinner Tuesday to Saturday, lunch on weekends. The menu changes every Thursday.", primary: "Book a table", secondary: "See this week's menu", media: "Dining room photo, 4:3" }),
        S("features", "two-column", "This week", { "f1.title": "Charred leeks", "f1.body": "Hazelnut, brown butter, aged sheep's cheese.", "f2.title": "Whole roast trout", "f2.body": "For two. Fennel, lemon, new potatoes.", "f3.title": "Rhubarb tart", "f3.body": "Vanilla cream, almond crumb." }),
        S("gallery", "grid", "The room", { img1: "Bar", img2: "Kitchen pass", img3: "Window tables", img4: "Terrace", img5: "Private room", img6: "Bread from the oven" }),
        S("split", "media-left", "Private dining for up to 14", { body: "The back room has its own entrance and a set menu built with you a week ahead. Good for birthdays, team dinners and rehearsal suppers.", link: "Ask about a date →", media: "Private room, 4:3" }),
        S("faq", "list", "Visiting", { q1: "Do you take walk-ins?", a1: "Yes. The bar and terrace are kept for walk-ins every night.", q2: "Can you handle allergies?", a2: "Tell us when you book. Most dishes can be adjusted.", q3: "Is there parking?", a3: "Street parking only. The tram stops two minutes away." }),
        S("cta", "centered", "Book a table", { body: "Bookings open 30 days ahead, at 10am.", primary: "Book a table" }),
        S("footer", "simple", "Footer", { legal: "Juniper · 14 Mill Lane", l1: "Hours", l2: "Instagram", l3: "Contact" })
      ]
    },
    services: {
      label: "Professional services", blurb: "Law, accounting, consulting: process, pricing approach, trust.",
      name: "Hale & Ortiz", preset: "editorial", pairing: "newsreader-inter", density: "comfortable", radius: 2, columns: 3,
      sections: [
        S("nav", "simple", "Hale & Ortiz", { link1: "Services", link2: "How we work", link3: "Fees", link4: "About", action: "Book a call" }),
        S("hero", "split", "Bookkeeping and tax for small businesses, at a fixed monthly fee", { lead: "Two accountants and a small team, looking after 120 businesses with under 50 staff.", primary: "Book a 20-minute call", secondary: "See what's included", media: "Team photo, 4:3" }),
        S("features", "numbered", "How an engagement works", { "f1.title": "A first call", "f1.body": "We look at your books and tell you plainly what needs doing.", "f2.title": "A fixed quote", "f2.body": "One monthly fee, written down, covering everything we agreed.", "f3.title": "Monthly close", "f3.body": "Your accounts are done by the 10th, with a one-page summary." }),
        S("split", "media-right", "No hourly billing, no surprise invoices", { body: "Questions by email or phone are part of the fee. If your business changes, we requote before doing extra work.", link: "How we set fees →", media: "Sample monthly summary, 4:3" }),
        S("quote", "large", "Client quote", { quote: "“The first accountants who explained my numbers instead of just filing them.”", name: "Client name", role: "Owner, Company" }),
        S("faq", "list", "Questions", { q1: "Can you take over from our current accountant?", a1: "Yes. We handle the handover and request the files ourselves.", q2: "Which software do you use?", a2: "Xero or QuickBooks, whichever you already have.", q3: "Do you work with businesses outside the city?", a3: "Yes. Most clients never visit the office." }),
        S("cta", "left", "Find out what your books need", { body: "A 20-minute call, no preparation needed.", primary: "Book a call" }),
        S("footer", "columns", "Footer", { brand: "Hale & Ortiz", tagline: "Chartered accountants.", "c1.title": "Services", "c1.l1": "Bookkeeping", "c1.l2": "Tax returns", "c1.l3": "Payroll", "c1.l4": "Advice", "c2.title": "Firm", "c2.l1": "About", "c2.l2": "Fees", "c2.l3": "Careers", "c3.title": "Contact", "c3.l1": "Email", "c3.l2": "Phone", "c3.l3": "Office" })
      ]
    },
    shop: {
      label: "Online shop", blurb: "Small product brand: products first, shipping and care.",
      name: "Kiln Street", preset: "swiss", pairing: "newsreader-inter", density: "comfortable", radius: 0, columns: 4,
      sections: [
        S("nav", "simple", "Kiln Street", { link1: "Shop", link2: "Collections", link3: "About", link4: "Stockists", action: "Cart (0)" }),
        S("hero", "left", "Stoneware made in small batches, for everyday use", { lead: "Plates, bowls and mugs thrown by hand in our Leeds workshop. Dishwasher safe.", primary: "Shop the collection", secondary: "Visit the workshop", media: "Table setting, 16:9" }, "shop-hero"),
        S("gallery", "grid", "New this month", { img1: "Dinner plate, ash", img2: "Pasta bowl, moss", img3: "Mug, oat", img4: "Serving dish, ash", img5: "Side plate, moss", img6: "Jug, oat", img7: "Cereal bowl, ash", img8: "Espresso cup, moss" }),
        S("features", "list", "Before you order", { "f1.title": "Shipping", "f1.body": "Packed in recycled card. UK delivery in 3–5 days.", "f2.title": "Returns", "f2.body": "30 days, unused. Breakages in transit replaced free.", "f3.title": "Care", "f3.body": "Dishwasher and microwave safe. Avoid sudden temperature changes.", "f4.title": "Seconds", "f4.body": "Pieces with small glaze marks, sold at 30% off." }),
        S("quote", "large", "Customer quote", { quote: "“Two years of daily use and the glaze still looks new.”", name: "Customer name", role: "Verified buyer" }),
        S("faq", "list", "Questions", { q1: "Do you ship outside the UK?", a1: "Yes, to Europe and North America. Rates are shown at checkout.", q2: "Is every piece identical?", a2: "No. Each is thrown by hand, so sizes and glaze vary slightly.", q3: "Do you take custom orders?", a3: "For restaurants and cafés, with a minimum of 40 pieces." }),
        S("cta", "left", "Get first look at new batches", { body: "One email when a batch comes out of the kiln. Nothing else.", primary: "Join the list" }),
        S("footer", "columns", "Footer", { brand: "Kiln Street", tagline: "Handmade stoneware from Leeds.", "c1.title": "Shop", "c1.l1": "Plates", "c1.l2": "Bowls", "c1.l3": "Mugs", "c1.l4": "Seconds", "c2.title": "About", "c2.l1": "Workshop", "c2.l2": "Stockists", "c2.l3": "Wholesale", "c3.title": "Help", "c3.l1": "Shipping", "c3.l2": "Returns", "c3.l3": "Contact" })
      ]
    },
    dashboard: {
      label: "Web app dashboard", blurb: "Signed-in product screen: sidebar, key numbers, a chart and a table.", shell: "app",
      name: "Tally app", preset: "product", pairing: "intertight-inter", density: "compact", radius: 6, columns: 4,
      sections: [
        S("sidebar", "left", "Tally", { n1: "Overview", n2: "Timesheets", n3: "Approvals", n4: "Projects", n5: "Reports", n6: "Settings", user: "Priya Shah", org: "Northpoint Studio" }),
        S("appbar", "title", "This week", { sub: "14–20 December · 12 people", secondary: "Export", primary: "New entry" }),
        S("stats", "row", "Week at a glance", { "s1.value": "142 h", "s1.label": "Logged so far", "s2.value": "86%", "s2.label": "Billable", "s3.value": "3", "s3.label": "Timesheets to approve", "s4.value": "11 h", "s4.label": "Unlogged gaps" }),
        S("chart", "bars", "Hours by day", { sub: "Today is highlighted. Weekends are usually empty." }),
        S("table", "rows", "Waiting for your approval", { link: "Open approvals →" })
      ]
    },
    mobile: {
      label: "Table booking", blurb: "Mobile restaurant reservations with a date, party size and available times.", shell: "mobile",
      name: "Juniper app", preset: "earth", pairing: "fraunces-sourcesans", density: "comfortable", radius: 8, columns: 2,
      sections: [
        S("appbar", "compact", "Juniper", { action: "My bookings" }),
        S("booking", "terrace", "Reserve a table", { date: "Tonight, 14 Jun", guests: "2 guests", label: "Available times", time1: "6:00 pm", time2: "7:30 pm", time3: "8:15 pm", primary: "Continue" }),
        S("tabbar", "dining", "Tabs", { t1: "Book", t2: "Menu", t3: "Visits", t4: "Profile" })
      ]
    },
    music: {
      label: "Music player", blurb: "Mobile player with album artwork, playback controls and a floating glass tab bar.", shell: "mobile",
      name: "Soundings", preset: "charcoal", pairing: "intertight-inter", density: "comfortable", radius: 16, columns: 1,
      sections: [
        S("appbar", "compact", "Now playing", { action: "Queue" }),
        S("player", "album", "Afterglow", { artist: "Mira Vale", elapsed: "1:24", duration: "3:52" }),
        S("tabbar", "glass", "Navigation", { t1: "Playing", t2: "Explore", t3: "Search", t4: "Library" })
      ]
    },
    portfolio: {
      label: "Personal portfolio", blurb: "Freelancer or job seeker: projects, process, contact.",
      name: "Mara Lindqvist", preset: "charcoal", pairing: "system", density: "comfortable", radius: 4, columns: 2,
      sections: [
        S("nav", "simple", "Mara Lindqvist", { link1: "Work", link2: "About", link3: "Writing", link4: "CV", action: "Get in touch" }),
        S("hero", "left", "Product designer working on tools people use all day", { lead: "Eight years on B2B software: scheduling, logistics and internal tools. Currently open to senior roles.", primary: "See selected work", secondary: "Download CV", media: "Recent project, 16:9" }, "portfolio-hero"),
        S("gallery", "grid", "Selected projects", { img1: "Dispatch planner redesign", img2: "Warehouse scanning app", img3: "Shift scheduling", img4: "Design system" }),
        S("features", "numbered", "How I work", { "f1.title": "Watch the work first", "f1.body": "I sit with the people who use the tool before drawing anything.", "f2.title": "Prototype the risky part", "f2.body": "The riskiest flow gets tested in the first two weeks.", "f3.title": "Ship, then measure", "f3.body": "Each release has one number we agreed to move." }),
        S("quote", "large", "Reference", { quote: "“Mara turned a forty-step process into six, and support tickets halved.”", name: "Reference name", role: "Head of Product, Company" }),
        S("cta", "left", "Hiring for a product design role?", { body: "I reply to every message within two days.", primary: "Email me" }),
        S("footer", "simple", "Footer", { legal: "© 2026 Mara Lindqvist", l1: "LinkedIn", l2: "Read.cv", l3: "Email" })
      ]
    }
  };

  /* Studio state for a template; "blank" is an empty page with the default style. */
  LK.fromTemplate = function (key) {
    var st = LK.defaultState(), t = LK.TEMPLATES[key];
    if (key === "blank") { st.sections = []; return st; }
    if (!t) return st;
    st.name = t.name; st.preset = t.preset; st.colors = Object.assign({}, LK.PRESETS[t.preset].colors); st.lighting = LK.PRESETS[t.preset].lighting;
    st.pairing = t.pairing; st.density = t.density; st.radius = t.radius; st.columns = t.columns; st.shell = t.shell || "site";
    st.sections = t.sections.map(function (x) {
      var sec = LK.makeSection(x.type);
      sec.variant = x.variant; sec.heading = x.heading;
      if (x.copy) sec.copy = Object.assign({}, x.copy);
      if (x.art) sec.art = { src: "assets/templates/" + x.art + ".webp", preset: t.preset };
      return sec;
    });
    return st;
  };
})();
