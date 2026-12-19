/* layoutkit studio: renders the live preview from state. */
(function () {
  "use strict";
  var LK = (window.LK = window.LK || {});

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  LK.esc = esc;

  function fontStack(name, fallback) {
    return name === "system-ui"
      ? "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
      : "'" + name + "', " + fallback;
  }

  function px(scale, step) { return Math.round(16 * Math.pow(scale, step)) + "px"; }

  /* CSS custom properties for the preview root. */
  LK.cssVars = function (st) {
    var p = LK.PAIRINGS[st.pairing], d = LK.DENSITIES[st.density], c = st.colors;
    var serif = /Newsreader|Fraunces/.test(p.display);
    return {
      "--lk-bg": c.bg, "--lk-surface": c.surface, "--lk-text": c.text, "--lk-muted": c.muted,
      "--lk-border": c.border, "--lk-accent": c.accent, "--lk-accent-text": c.accentText,
      "--lk-radius": st.radius + "px",
      "--lk-unit": d.unit + "px",
      "--lk-section": d.section + "px",
      "--lk-max": st.maxWidth + "px",
      "--lk-gutter": d.unit * 3 + "px",
      "--lk-cols": String(st.columns),
      "--lk-scale": String(p.scale),
      "--lk-font-display": fontStack(p.display, serif ? "Georgia, serif" : "system-ui, sans-serif"),
      "--lk-font-body": fontStack(p.body, "system-ui, sans-serif"),
      "--lk-display-weight": String(p.displayWeight),
      "--lk-fs-h1": px(p.scale, 5), "--lk-fs-h1-min": px(p.scale, 3), "--lk-fs-h1-sm": px(p.scale, 2.5),
      "--lk-fs-h2": px(p.scale, 3), "--lk-fs-h2-min": px(p.scale, 2),
      "--lk-fs-h3": px(p.scale, 1), "--lk-fs-lead": px(p.scale, 0.5)
    };
  };

  /* art: sample render shown only while the palette it was made for is active. */
  function media(captionHtml, ratio, art) {
    var img = art ? '<img src="' + esc(art.src) + '" alt="" draggable="false">' : "";
    return '<div class="lk-media' + (art ? " has-art" : "") + '" style="aspect-ratio:' + (ratio || "16 / 10") + '">' + img + "<span>" + captionHtml + "</span></div>";
  }
  function artFor(s, st) { return s.art && st.preset === s.art.preset ? s.art : null; }

  /* Custom-section elements. Each is wrapped so it can be selected and dragged. */
  function block(b, selectedBlockId) {
    var inner;
    switch (b.kind) {
      case "heading":
        inner = b.level === 3 ? '<h3 class="lk-h3" data-edit="block">' + esc(b.text) + "</h3>" : '<h2 class="lk-h2" data-edit="block">' + esc(b.text) + "</h2>";
        break;
      case "text": inner = '<p class="lk-body" data-edit="block">' + esc(b.text) + "</p>"; break;
      case "button":
        inner = '<a class="lk-btn ' + (b.style === "secondary" ? "lk-btn-secondary" : "lk-btn-primary") + '" href="#" data-edit="block">' + esc(b.text) + "</a>";
        break;
      case "image": inner = media('<span data-edit="caption">' + esc(b.caption) + "</span>", String(b.ratio || "4:3").replace(":", " / ")); break;
      case "list":
        inner = '<ul class="lk-ul">' + (b.items || []).map(function (it, i) { return '<li data-edit="item" data-i="' + i + '">' + esc(it) + "</li>"; }).join("") + "</ul>";
        break;
      case "divider": inner = '<hr class="lk-hr">'; break;
      default: inner = "";
    }
    return '<div class="lk-blk lk-blk-' + esc(b.kind) + (b.id === selectedBlockId ? " is-selected" : "") + '" data-bid="' + esc(b.id) + '" data-kind="' + esc(LK.BLOCKS[b.kind] ? LK.BLOCKS[b.kind].label : b.kind) + '">' + inner + "</div>";
  }
  function head(s, tag, cls) {
    return "<" + (tag || "h2") + ' class="' + (cls || "lk-h2") + '" data-edit="heading">' + esc(s.heading) + "</" + (tag || "h2") + ">";
  }
  function n(st, max) { return Math.max(1, Math.min(st.columns, max || 4)); }

  /* Section copy: the person's text from s.copy, or the sample text. Clearing a field restores the sample. */
  function val(s, key, def) { var v = s.copy && s.copy[key]; return typeof v === "string" && v !== "" ? v : def; }
  function copier(s) {
    return function (key, def) { return '<span data-edit="copy" data-key="' + key + '">' + esc(val(s, key, def)) + "</span>"; };
  }

  var FEATURES = [
    ["Bank feeds, matched", "Transactions arrive every hour and are paired with open invoices by amount, date and reference."],
    ["Exceptions, not everything", "You review the handful of payments that don't match cleanly. The rest close on their own."],
    ["An audit trail you can read", "Each match records which rule made it, so your auditor can follow it without a call."],
    ["Works with your ledger", "Posts to Xero, QuickBooks and NetSuite. No new chart of accounts to learn."]
  ];

  function icon(path) {
    return '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="' + path + '"/></svg>';
  }
  var calendar = "M4 5h16v16H4z M8 3v4m8-4v4M4 10h16M8 15h2";
  var person = "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 6 0 0 1 16 0";
  var diningIcons = [calendar, "M5 3h14v18H5z M9 8h6m-6 4h6m-6 4h3", "M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2", person];

  var musicIcons = [
    "M4 9v6m4-11v16m4-13v10m4-14v18m4-13v8",
    "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M16 8l-3 5-5 3 3-5z",
    "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6",
    "M4 4v16M9 4v16M14 5l5 15"
  ];

  var defaultIcons = ["M3 10l9-7 9 7v11h-6v-7H9v7H3z", musicIcons[2], "M2 12h5l3-8 4 16 3-8h5", person];

  function seconds(value) {
    var match = /^(\d{1,3}):([0-5]\d)$/.exec(value);
    return match ? Number(match[1]) * 60 + Number(match[2]) : 0;
  }

  var R = {
    custom: function (s, st, sel) {
      var tpl = String(s.variant).split(":").map(function (x) { return x + "fr"; }).join(" ");
      var cols = (s.columns || [[]]).map(function (col, i) {
        var body = col.length ? col.map(function (b) { return block(b, sel.blockId); }).join("") : '<div class="lk-col-empty">Drop elements here</div>';
        return '<div class="lk-col" data-col="' + i + '">' + body + "</div>";
      }).join("");
      return '<section class="lk-sec lk-custom"><div class="lk-wrap"><div class="lk-cols" style="--tpl:' + tpl + ";--ncols:" + (s.columns || [[]]).length + '">' + cols + "</div></div></section>";
    },
    nav: function (s) {
      var t = copier(s), links = ["Product", "Pricing", "Docs", "Customers"];
      return '<header class="lk-nav"><div class="lk-wrap lk-nav-in">' +
        '<a class="lk-wordmark" href="#" data-edit="heading">' + esc(s.heading) + "</a>" +
        '<nav class="lk-nav-links">' + links.map(function (l, i) { return '<a href="#">' + t("link" + (i + 1), l) + "</a>"; }).join("") + "</nav>" +
        '<a class="lk-btn lk-btn-primary lk-btn-sm" href="#">' + t("action", "Start free trial") + "</a>" +
        '<button class="lk-menu" aria-label="Open menu">Menu</button></div></header>';
    },
    hero: function (s, st) {
      var t = copier(s), art = artFor(s, st);
      var text = '<div class="lk-hero-text">' + head(s, "h1", "lk-h1") +
        '<p class="lk-lead">' + t("lead", "Northwind connects to your bank and ledger, matches payments to invoices, and leaves you only the exceptions.") + "</p>" +
        '<div class="lk-actions"><a class="lk-btn lk-btn-primary" href="#">' + t("primary", "Start free trial") + '</a><a class="lk-btn lk-btn-secondary" href="#">' + t("secondary", "See how matching works") + "</a></div></div>";
      if (s.variant === "split") return '<section class="lk-sec lk-hero lk-hero-split"><div class="lk-wrap lk-split">' + text + media(t("media", "Product screenshot, 4:3"), "4 / 3", art) + "</div></section>";
      if (s.variant === "centered") return '<section class="lk-sec lk-hero lk-hero-centered"><div class="lk-wrap">' + text + "</div></section>";
      return '<section class="lk-sec lk-hero lk-hero-left"><div class="lk-wrap">' + text + media(t("media", "Product screenshot, 16:9"), "16 / 9", art) + "</div></section>";
    },
    proof: function (s) {
      var t = copier(s), names = ["Customer one", "Customer two", "Customer three", "Customer four", "Customer five"];
      return '<section class="lk-sec lk-sec-tight lk-proof"><div class="lk-wrap"><p class="lk-label" data-edit="heading">' + esc(s.heading) + '</p><ul class="lk-proof-list">' +
        names.map(function (x, i) { return "<li>" + t("item" + (i + 1), x) + "</li>"; }).join("") + "</ul></div></section>";
    },
    features: function (s, st) {
      var t = copier(s);
      var items = FEATURES.slice(0, Math.max(3, n(st))).map(function (f, i) { var k = "f" + (i + 1); return [t(k + ".title", f[0]), t(k + ".body", f[1])]; });
      if (s.variant === "numbered") {
        return '<section class="lk-sec"><div class="lk-wrap">' + head(s) + '<ol class="lk-steps">' + items.map(function (f, i) {
          return '<li><span class="lk-step-n">' + String(i + 1).padStart(2, "0") + "</span><div><h3 class=\"lk-h3\">" + f[0] + "</h3><p>" + f[1] + "</p></div></li>";
        }).join("") + "</ol></div></section>";
      }
      if (s.variant === "two-column") {
        return '<section class="lk-sec"><div class="lk-wrap lk-twocol"><div>' + head(s) + '</div><dl class="lk-deflist">' + items.map(function (f) {
          return "<div><dt>" + f[0] + "</dt><dd>" + f[1] + "</dd></div>";
        }).join("") + "</dl></div></section>";
      }
      return '<section class="lk-sec"><div class="lk-wrap">' + head(s) + '<ul class="lk-list" style="--n:' + n(st, 3) + '">' + items.map(function (f) {
        return '<li><h3 class="lk-h3">' + f[0] + "</h3><p>" + f[1] + "</p></li>";
      }).join("") + "</ul></div></section>";
    },
    split: function (s) {
      var t = copier(s);
      var text = "<div>" + head(s) + '<p class="lk-body">' + t("body", "When a payment covers three invoices minus a fee, Northwind proposes the split and shows the arithmetic. Accept it, adjust it, or send it back with a note for your AR team.") +
        '</p><a class="lk-link" href="#">' + t("link", "Read the matching guide →") + "</a></div>";
      var m = media(t("media", "Matching view, 4:3"), "4 / 3");
      return '<section class="lk-sec"><div class="lk-wrap lk-split lk-split-' + esc(s.variant) + '">' + (s.variant === "media-left" ? m + text : text + m) + "</div></section>";
    },
    stats: function (s, st) {
      var t = copier(s), data = [["2.1 days", "Faster month-end close"], ["94%", "Payments matched automatically"], ["0", "Spreadsheets to maintain"], ["14", "Ledger integrations"]];
      return '<section class="lk-sec"><div class="lk-wrap">' + head(s) + '<dl class="lk-stats" style="--n:' + n(st) + '">' + data.slice(0, n(st)).map(function (x, i) {
        return "<div><dt>" + t("s" + (i + 1) + ".value", x[0]) + "</dt><dd>" + t("s" + (i + 1) + ".label", x[1]) + "</dd></div>";
      }).join("") + '</dl><p class="lk-note">Placeholder figures. Replace with your own.</p></div></section>';
    },
    gallery: function (s, st) {
      var t = copier(s), out = [];
      for (var i = 0; i < n(st) * 2; i++) out.push(media(t("img" + (i + 1), "Screenshot " + (i + 1)), "4 / 3"));
      return '<section class="lk-sec"><div class="lk-wrap">' + head(s) + '<div class="lk-gallery" style="--n:' + n(st) + '">' + out.join("") + "</div></div></section>";
    },
    quote: function (s) {
      var t = copier(s);
      return '<section class="lk-sec"><div class="lk-wrap"><figure class="lk-quote"><blockquote>' + t("quote", "“We used to lose the first week of every month to reconciliation. Now it’s an afternoon, and I trust the numbers more.”") + "</blockquote>" +
        "<figcaption><strong>" + t("name", "Name Surname") + "</strong> · " + t("role", "Controller, Company") + "</figcaption></figure></div></section>";
    },
    pricing: function (s, st) {
      var t = copier(s), plans = [["Starter", "$49", "One entity, one bank feed, monthly close."], ["Team", "$149", "Up to five entities and unlimited feeds."], ["Scale", "Custom", "Multi-currency, SSO and a named contact."]];
      var cols = Math.min(3, Math.max(2, n(st)));
      return '<section class="lk-sec"><div class="lk-wrap">' + head(s) + '<div class="lk-pricing" style="--n:' + cols + '">' + plans.slice(0, cols).map(function (p, i) {
        var k = "p" + (i + 1), rec = i === 1, price = val(s, k + ".price", p[1]);
        var period = val(s, k + ".period", price.charAt(0) === "$" ? "/month" : "");
        return '<div class="lk-plan">' + (rec ? '<p class="lk-label lk-accent">' + t("recommended", "Recommended") + "</p>" : '<p class="lk-label">&nbsp;</p>') +
          '<h3 class="lk-h3">' + t(k + ".name", p[0]) + '</h3><p class="lk-price">' + t(k + ".price", p[1]) + (period ? "<span>" + t(k + ".period", period) + "</span>" : "") + "</p><p>" + t(k + ".desc", p[2]) + "</p>" +
          '<a class="lk-btn ' + (rec ? "lk-btn-primary" : "lk-btn-secondary") + '" href="#">' + t(k + ".action", "Choose " + val(s, k + ".name", p[0])) + "</a></div>";
      }).join("") + "</div></div></section>";
    },
    faq: function (s) {
      var t = copier(s), q = [["Do you replace our accounting software?", "No. Northwind sits between your bank and your ledger and posts matched entries back to it."],
        ["What happens to payments you can't match?", "They go to an exceptions queue with the closest candidates and the reason each one failed."],
        ["How long does setup take?", "Connecting a bank and a ledger takes about twenty minutes. Matching rules learn from your first month."]];
      return '<section class="lk-sec"><div class="lk-wrap lk-twocol"><div>' + head(s) + '</div><div class="lk-faq">' + q.map(function (x, i) {
        return "<details><summary>" + t("q" + (i + 1), x[0]) + "</summary><p>" + t("a" + (i + 1), x[1]) + "</p></details>";
      }).join("") + "</div></div></section>";
    },
    cta: function (s) {
      var t = copier(s);
      return '<section class="lk-sec lk-cta lk-cta-' + esc(s.variant) + '"><div class="lk-wrap">' + head(s) +
        '<p class="lk-body">' + t("body", "Free for 30 days. Connect a sandbox bank account if you want to try it on test data first.") + "</p>" +
        '<div class="lk-actions"><a class="lk-btn lk-btn-primary" href="#">' + t("primary", "Start free trial") + "</a></div></div></section>";
    },
    footer: function (s) {
      var t = copier(s);
      if (s.variant === "columns") {
        var cols = [["Product", ["Matching", "Integrations", "Pricing", "Changelog"]], ["Company", ["About", "Customers", "Careers"]], ["Resources", ["Docs", "Guides", "Status"]]];
        return '<footer class="lk-footer"><div class="lk-wrap lk-footer-cols"><div><p class="lk-wordmark">' + t("brand", "Northwind") + '</p><p class="lk-note">' + t("tagline", "Reconciliation for small finance teams.") + "</p></div>" +
          cols.map(function (c, ci) {
            var k = "c" + (ci + 1);
            return '<div><p class="lk-label">' + t(k + ".title", c[0]) + "</p><ul>" + c[1].map(function (l, li) { return '<li><a href="#">' + t(k + ".l" + (li + 1), l) + "</a></li>"; }).join("") + "</ul></div>";
          }).join("") + "</div></footer>";
      }
      return '<footer class="lk-footer"><div class="lk-wrap lk-footer-simple"><span>' + t("legal", "© 2026 Northwind") + "</span><nav>" +
        ["Privacy", "Terms", "Contact"].map(function (l, i) { return '<a href="#">' + t("l" + (i + 1), l) + "</a>"; }).join("") + "</nav></div></footer>";
    },

    /* ---------------------------------------------------------------- app screens */
    sidebar: function (s) {
      var t = copier(s), links = ["Overview", "Timesheets", "Approvals", "Projects", "Reports", "Settings"];
      return '<aside class="lk-sidebar"><a class="lk-wordmark" href="#" data-edit="heading">' + esc(s.heading) + "</a>" +
        '<nav class="lk-side-nav">' + links.map(function (l, i) {
          return '<a href="#"' + (i === 0 ? ' class="is-current" aria-current="page"' : "") + ">" + t("n" + (i + 1), l) + "</a>";
        }).join("") + "</nav>" +
        '<p class="lk-side-user"><strong>' + t("user", "Priya Shah") + "</strong>" + t("org", "Northpoint Studio") + "</p>" +
        '<button class="lk-menu" aria-label="Open menu">Menu</button></aside>';
    },
    appbar: function (s) {
      var t = copier(s);
      if (s.variant === "compact") {
        return '<header class="lk-topbar"><div class="lk-wrap lk-topbar-in"><h1 class="lk-topbar-title" data-edit="heading">' + esc(s.heading) + "</h1>" +
          '<a class="lk-link" href="#">' + t("action", "Filter") + "</a></div></header>";
      }
      return '<header class="lk-sec lk-appbar"><div class="lk-wrap lk-appbar-in"><div>' + head(s, "h1", "lk-app-h1") +
        '<p class="lk-sub">' + t("sub", "14–20 December · 12 people") + "</p></div>" +
        '<div class="lk-actions-inline"><a class="lk-btn lk-btn-secondary" href="#">' + t("secondary", "Export") + '</a><a class="lk-btn lk-btn-primary" href="#">' + t("primary", "New entry") + "</a></div></div></header>";
    },
    chart: function (s) {
      var t = copier(s), days = [["Mon", 82], ["Tue", 90], ["Wed", 100], ["Thu", 74], ["Fri", 58], ["Sat", 6], ["Sun", 0]], today = 3;
      return '<section class="lk-sec"><div class="lk-wrap"><div class="lk-sec-head">' + head(s, "h2", "lk-app-h2") + '<p class="lk-sub">' + t("sub", "Today is highlighted.") + "</p></div>" +
        '<div class="lk-chart" role="img" aria-label="Bar chart of hours by day">' + days.map(function (d, i) {
          return '<div class="lk-bar' + (i === today ? " is-now" : "") + '"><div class="lk-bar-track"><i style="height:' + Math.max(d[1], 1) + '%"></i></div><span>' + d[0] + "</span></div>";
        }).join("") + "</div></div></section>";
    },
    table: function (s) {
      var t = copier(s), cols = ["Person", "Project", "Status", "Hours"];
      var rows = [["Ana Ruiz", "Harbor rebrand", "Submitted", "38.5"], ["Tom Becker", "Ledger API", "Submitted", "41.0"], ["Mei Lin", "Harbor rebrand", "Returned", "29.5"], ["Sam Okafor", "Internal", "Submitted", "36.0"]];
      return '<section class="lk-sec"><div class="lk-wrap"><div class="lk-sec-head lk-sec-head-row">' + head(s, "h2", "lk-app-h2") + '<a class="lk-link" href="#">' + t("link", "View all →") + "</a></div>" +
        '<div class="lk-table-wrap"><table class="lk-table"><thead><tr>' + cols.map(function (c, j) {
          return "<th" + (j === 3 ? ' class="num"' : "") + ">" + t("h" + (j + 1), c) + "</th>";
        }).join("") + "</tr></thead><tbody>" + rows.map(function (r, i) {
          return "<tr>" + r.map(function (c, j) {
            var cell = t("r" + (i + 1) + ".c" + (j + 1), c);
            return j === 2 ? '<td><span class="lk-dot" aria-hidden="true"></span>' + cell + "</td>" : "<td" + (j === 3 ? ' class="num"' : "") + ">" + cell + "</td>";
          }).join("") + "</tr>";
        }).join("") + "</tbody></table></div></div></section>";
    },
    items: function (s) {
      var t = copier(s), defs = [["Harbor rebrand", "Due Friday · 6 open tasks", "62%"], ["Ledger API", "Due 9 Jan · 2 open tasks", "88%"], ["Internal tools", "No due date", "40%"], ["Website refresh", "Starts in January", "0%"]];
      var count = Math.max(1, Math.min(8, parseInt(val(s, "rows", "3"), 10) || 3)); // copy.rows: how many rows
      var rows = [];
      for (var i = 0; i < count; i++) {
        var d = defs[i] || ["Item " + (i + 1), "Details", ""], key = "i" + (i + 1);
        rows.push('<li><div><strong>' + t(key + ".title", d[0]) + "</strong><span>" + t(key + ".meta", d[1]) + '</span></div><span class="lk-item-value">' + t(key + ".value", d[2]) + "</span></li>");
      }
      return '<section class="lk-sec"><div class="lk-wrap">' + head(s, "h2", "lk-app-h2") + '<ul class="lk-items">' + rows.join("") + "</ul></div></section>";
    },
    player: function (s) {
      var t = copier(s), total = seconds(val(s, "duration", "3:52"));
      var progress = total ? Math.min(100, seconds(val(s, "elapsed", "1:24")) / total * 100) : 0;
      var controls = [
        ["Shuffle", "M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3"],
        ["Previous", "M5 5v14M19 5 8 12l11 7z"],
        ["Pause", "M6 4h4v16H6zM14 4h4v16h-4z"],
        ["Next", "M19 5v14M5 5l11 7-11 7z"],
        ["Repeat", "M3 12V9q0-4 4-4h13l-3-3m3 3-3 3M21 12v3q0 4-4 4H4l3 3m-3-3 3-3"]
      ];
      return '<section class="lk-player"><div class="lk-cover" role="img" aria-label="Album artwork, a sailboat at sunset"></div>' +
        '<div class="lk-track"><div>' + head(s, "h2", "lk-track-name") + t("artist", "Mira Vale") + '</div>' +
        '<button type="button" aria-label="Save track">' + icon("M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6z") + '</button></div>' +
        '<div class="lk-progress"><i style="width:' + progress + '%"></i></div>' +
        '<div class="lk-timescale">' + t("elapsed", "1:24") + t("duration", "3:52") + '</div>' +
        '<div class="lk-transport">' + controls.map(function (c) {
          return '<button type="button" aria-label="' + c[0] + '">' + icon(c[1]) + '</button>';
        }).join("") + '</div></section>';
    },
    booking: function (s) {
      var t = copier(s);
      function picker(path, label) {
        return '<div class="lk-picker">' + icon(path) + label + icon("M7 10l5 5 5-5") + '</div>';
      }
      return '<section class="lk-booking"><div class="lk-terrace" aria-hidden="true"></div><div class="lk-wrap">' +
        head(s, "h2", "lk-h2") + picker(calendar, t("date", "Tonight, 14 Jun")) + picker(person, t("guests", "2 guests")) +
        '<strong>' + t("label", "Available times") + '</strong><div class="lk-times">' +
        ["6:00 pm", "7:30 pm", "8:15 pm"].map(function (time, i) {
          return '<div>' + t("time" + (i + 1), time) + '</div>';
        }).join("") + '</div><a class="lk-btn lk-btn-primary" href="#">' + t("primary", "Continue") + icon("M4 12h16m-7-7 7 7-7 7") + "</a></div></section>";
    },
    form: function (s) {
      var t = copier(s), fields = [["Full name", "Priya Shah"], ["Work email", "priya@northpoint.studio"], ["Time zone", "Europe/London (GMT)"]];
      var intro = "<div>" + head(s, "h2", "lk-app-h2") + '<p class="lk-sub">' + t("desc", "Shown on timesheets and approval emails.") + "</p></div>";
      var body = '<div class="lk-form">' + fields.map(function (f, i) {
        var k = "f" + (i + 1);
        return '<div class="lk-field"><span class="lk-field-label">' + t(k + ".label", f[0]) + '</span><span class="lk-input">' + t(k + ".value", f[1]) + "</span></div>";
      }).join("") + '<div class="lk-actions-inline"><a class="lk-btn lk-btn-primary" href="#">' + t("primary", "Save changes") + '</a><a class="lk-btn lk-btn-secondary" href="#">' + t("secondary", "Cancel") + "</a></div></div>";
      return '<section class="lk-sec lk-form-sec"><div class="lk-wrap' + (s.variant === "two-column" ? " lk-form-two" : "") + '">' + intro + body + "</div></section>";
    },
    empty: function (s) {
      var t = copier(s);
      return '<section class="lk-sec lk-empty lk-empty-' + esc(s.variant) + '"><div class="lk-wrap">' + head(s, "h2", "lk-app-h2") +
        '<p class="lk-sub">' + t("body", "Reports you save will appear here.") + "</p>" +
        '<div class="lk-actions-inline"><a class="lk-btn lk-btn-primary" href="#">' + t("primary", "Create a report") + "</a></div></div></section>";
    },
    tabbar: function (s, st) {
      var glass = s.variant === "glass" && st.shell === "mobile";
      var dining = s.variant === "dining" || (glass && st.sections.some(function (x) { return x.type === "booking"; }));
      var music = glass && st.sections.some(function (x) { return x.type === "player"; });
      var paths = dining ? diningIcons : music ? musicIcons : glass ? defaultIcons : null;
      var t = copier(s), tabs = dining ? ["Book", "Menu", "Visits", "Profile"] : music ? ["Playing", "Explore", "Search", "Library"] : ["Home", "Search", "Activity", "Profile"];
      return '<nav class="lk-tabbar' + (glass ? " lk-glass" : "") + '" aria-label="' + esc(s.heading) + '">' + tabs.map(function (l, i) {
        return '<a href="#"' + (i === 0 ? ' class="is-current" aria-current="page"' : "") + ">" + (paths ? icon(paths[i]) : "") + t("t" + (i + 1), l) + "</a>";
      }).join("") + "</nav>";
    }
  };

  function tools(s, i, count) {
    var label = esc(LK.SECTIONS[s.type].label);
    return '<div class="lk-tools" contenteditable="false">' +
      '<button type="button" class="lk-grab" data-tool="drag" aria-label="Drag ' + label + ' to move" title="Drag to move"><span aria-hidden="true">⠿</span> ' + label + "</button>" +
      '<button type="button" data-tool="up" aria-label="Move ' + label + ' up"' + (i === 0 ? " disabled" : "") + ">↑</button>" +
      '<button type="button" data-tool="down" aria-label="Move ' + label + ' down"' + (i === count - 1 ? " disabled" : "") + ">↓</button>" +
      '<button type="button" data-tool="dup" aria-label="Duplicate ' + label + '" title="Duplicate">Copy</button>' +
      '<button type="button" data-tool="del" aria-label="Delete ' + label + '" title="Delete">×</button></div>';
  }

  /* sel: { sectionId, blockId } */
  LK.renderPreview = function (st, root, sel) {
    sel = sel || {};
    var vars = LK.cssVars(st);
    Object.keys(vars).forEach(function (k) { root.style.setProperty(k, vars[k]); });
    var blocks = st.sections.map(function (s, i) {
      var html = (R[s.type] || function () { return ""; })(s, st, sel);
      var note = s.notes ? '<p class="lk-preview-note">Note: ' + esc(s.notes) + "</p>" : "";
      return '<div class="lk-block' + (s.type === "sidebar" ? " lk-block-aside" : "") + (s.id === sel.sectionId ? " is-selected" : "") + '" data-id="' + esc(s.id) + '">' + tools(s, i, st.sections.length) + html + note + "</div>";
    }).join("") || '<div class="lk-empty-page">Drag a layout here from “Add to page” to start.</div>';
    /* App and mobile shells get their own container, so container queries see the app's width. */
    var shell = st.shell === "app" || st.shell === "mobile" ? st.shell : "site";
    root.innerHTML = shell === "site" ? blocks : '<div class="lk-shell lk-shell-' + shell + '">' + blocks + "</div>";
  };
})();
