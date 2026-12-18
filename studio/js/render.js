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

  function media(caption, ratio, editable) {
    return '<div class="lk-media" style="aspect-ratio:' + (ratio || "16 / 10") + '"><span' + (editable ? ' data-edit="caption"' : "") + ">" + esc(caption) + "</span></div>";
  }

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
      case "image": inner = media(b.caption, String(b.ratio || "4:3").replace(":", " / "), true); break;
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

  var FEATURES = [
    ["Bank feeds, matched", "Transactions arrive every hour and are paired with open invoices by amount, date and reference."],
    ["Exceptions, not everything", "You review the handful of payments that don't match cleanly. The rest close on their own."],
    ["An audit trail you can read", "Each match records which rule made it, so your auditor can follow it without a call."],
    ["Works with your ledger", "Posts to Xero, QuickBooks and NetSuite. No new chart of accounts to learn."]
  ];

  var R = {
    custom: function (s, st, sel) {
      var tpl = String(s.variant).split(":").map(function (x) { return x + "fr"; }).join(" ");
      var cols = (s.columns || [[]]).map(function (col, i) {
        var body = col.length ? col.map(function (b) { return block(b, sel.blockId); }).join("") : '<div class="lk-col-empty">Drop elements here</div>';
        return '<div class="lk-col" data-col="' + i + '">' + body + "</div>";
      }).join("");
      return '<section class="lk-sec lk-custom"><div class="lk-wrap"><div class="lk-cols" style="--tpl:' + tpl + ";--ncols:" + (s.columns || [[]]).length + '">' + cols + "</div></div></section>";
    },
    nav: function (s, st) {
      return '<header class="lk-nav"><div class="lk-wrap lk-nav-in">' +
        '<a class="lk-wordmark" href="#" data-edit="heading">' + esc(s.heading) + "</a>" +
        '<nav class="lk-nav-links"><a href="#">Product</a><a href="#">Pricing</a><a href="#">Docs</a><a href="#">Customers</a></nav>' +
        '<a class="lk-btn lk-btn-primary lk-btn-sm" href="#">Start free trial</a>' +
        '<button class="lk-menu" aria-label="Open menu">Menu</button></div></header>';
    },
    hero: function (s) {
      var text = '<div class="lk-hero-text">' + head(s, "h1", "lk-h1") +
        '<p class="lk-lead">Northwind connects to your bank and ledger, matches payments to invoices, and leaves you only the exceptions.</p>' +
        '<div class="lk-actions"><a class="lk-btn lk-btn-primary" href="#">Start free trial</a><a class="lk-btn lk-btn-secondary" href="#">See how matching works</a></div></div>';
      if (s.variant === "split") return '<section class="lk-sec lk-hero lk-hero-split"><div class="lk-wrap lk-split">' + text + media("Product screenshot, 4:3", "4 / 3") + "</div></section>";
      if (s.variant === "centered") return '<section class="lk-sec lk-hero lk-hero-centered"><div class="lk-wrap">' + text + "</div></section>";
      return '<section class="lk-sec lk-hero lk-hero-left"><div class="lk-wrap">' + text + media("Product screenshot, 16:9", "16 / 9") + "</div></section>";
    },
    proof: function (s) {
      var names = ["Customer one", "Customer two", "Customer three", "Customer four", "Customer five"];
      return '<section class="lk-sec lk-sec-tight lk-proof"><div class="lk-wrap"><p class="lk-label">' + esc(s.heading) + '</p><ul class="lk-proof-list">' +
        names.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div></section>";
    },
    features: function (s, st) {
      var items = FEATURES.slice(0, Math.max(3, n(st)));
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
      var text = "<div>" + head(s) + '<p class="lk-body">When a payment covers three invoices minus a fee, Northwind proposes the split and shows the arithmetic. Accept it, adjust it, or send it back with a note for your AR team.</p><a class="lk-link" href="#">Read the matching guide →</a></div>';
      var m = media("Matching view, 4:3", "4 / 3");
      return '<section class="lk-sec"><div class="lk-wrap lk-split lk-split-' + esc(s.variant) + '">' + (s.variant === "media-left" ? m + text : text + m) + "</div></section>";
    },
    stats: function (s, st) {
      var data = [["2.1 days", "Faster month-end close"], ["94%", "Payments matched automatically"], ["0", "Spreadsheets to maintain"], ["14", "Ledger integrations"]];
      return '<section class="lk-sec"><div class="lk-wrap">' + head(s) + '<dl class="lk-stats" style="--n:' + n(st) + '">' + data.slice(0, n(st)).map(function (x) {
        return "<div><dt>" + x[0] + "</dt><dd>" + x[1] + "</dd></div>";
      }).join("") + '</dl><p class="lk-note">Placeholder figures. Replace with your own.</p></div></section>';
    },
    gallery: function (s, st) {
      var out = [];
      for (var i = 0; i < n(st) * 2; i++) out.push(media("Screenshot " + (i + 1), "4 / 3"));
      return '<section class="lk-sec"><div class="lk-wrap">' + head(s) + '<div class="lk-gallery" style="--n:' + n(st) + '">' + out.join("") + "</div></div></section>";
    },
    quote: function () {
      return '<section class="lk-sec"><div class="lk-wrap"><figure class="lk-quote"><blockquote>“We used to lose the first week of every month to reconciliation. Now it’s an afternoon, and I trust the numbers more.”</blockquote>' +
        "<figcaption><strong>Name Surname</strong> · Controller, Company</figcaption></figure></div></section>";
    },
    pricing: function (s, st) {
      var plans = [["Starter", "$49", "One entity, one bank feed, monthly close."], ["Team", "$149", "Up to five entities and unlimited feeds."], ["Scale", "Custom", "Multi-currency, SSO and a named contact."]];
      var cols = Math.min(3, Math.max(2, n(st)));
      return '<section class="lk-sec"><div class="lk-wrap">' + head(s) + '<div class="lk-pricing" style="--n:' + cols + '">' + plans.slice(0, cols).map(function (p, i) {
        var rec = i === 1 || (cols === 2 && i === 1);
        return '<div class="lk-plan">' + (rec ? '<p class="lk-label lk-accent">Recommended</p>' : '<p class="lk-label">&nbsp;</p>') +
          '<h3 class="lk-h3">' + p[0] + '</h3><p class="lk-price">' + p[1] + (p[1].charAt(0) === "$" ? "<span>/month</span>" : "") + "</p><p>" + p[2] + "</p>" +
          '<a class="lk-btn ' + (rec ? "lk-btn-primary" : "lk-btn-secondary") + '" href="#">Choose ' + p[0] + "</a></div>";
      }).join("") + "</div></div></section>";
    },
    faq: function (s) {
      var q = [["Do you replace our accounting software?", "No. Northwind sits between your bank and your ledger and posts matched entries back to it."],
        ["What happens to payments you can't match?", "They go to an exceptions queue with the closest candidates and the reason each one failed."],
        ["How long does setup take?", "Connecting a bank and a ledger takes about twenty minutes. Matching rules learn from your first month."]];
      return '<section class="lk-sec"><div class="lk-wrap lk-twocol"><div>' + head(s) + '</div><div class="lk-faq">' + q.map(function (x) {
        return "<details><summary>" + x[0] + "</summary><p>" + x[1] + "</p></details>";
      }).join("") + "</div></div></section>";
    },
    cta: function (s) {
      return '<section class="lk-sec lk-cta lk-cta-' + esc(s.variant) + '"><div class="lk-wrap">' + head(s) +
        '<p class="lk-body">Free for 30 days. Connect a sandbox bank account if you want to try it on test data first.</p>' +
        '<div class="lk-actions"><a class="lk-btn lk-btn-primary" href="#">Start free trial</a></div></div></section>';
    },
    footer: function (s) {
      if (s.variant === "columns") {
        var cols = [["Product", ["Matching", "Integrations", "Pricing", "Changelog"]], ["Company", ["About", "Customers", "Careers"]], ["Resources", ["Docs", "Guides", "Status"]]];
        return '<footer class="lk-footer"><div class="lk-wrap lk-footer-cols"><div><p class="lk-wordmark">Northwind</p><p class="lk-note">Reconciliation for small finance teams.</p></div>' +
          cols.map(function (c) { return "<div><p class=\"lk-label\">" + c[0] + "</p><ul>" + c[1].map(function (l) { return '<li><a href="#">' + l + "</a></li>"; }).join("") + "</ul></div>"; }).join("") +
          "</div></footer>";
      }
      return '<footer class="lk-footer"><div class="lk-wrap lk-footer-simple"><span>© 2026 Northwind</span><nav><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Contact</a></nav></div></footer>';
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
    root.innerHTML = st.sections.map(function (s, i) {
      var html = (R[s.type] || function () { return ""; })(s, st, sel);
      var note = s.notes ? '<p class="lk-preview-note">Note: ' + esc(s.notes) + "</p>" : "";
      return '<div class="lk-block' + (s.id === sel.sectionId ? " is-selected" : "") + '" data-id="' + esc(s.id) + '">' + tools(s, i, st.sections.length) + html + note + "</div>";
    }).join("") || '<div class="lk-empty-page">Drag a layout here from “Add to page” to start.</div>';
  };
})();
