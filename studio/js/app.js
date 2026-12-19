/* layoutkit studio: UI controller (state, canvas editing, storage, export). */
(function () {
  "use strict";
  var LK = window.LK;
  var STATE_KEY = "layoutkit:state";
  var PRESETS_KEY = "layoutkit:presets";
  var WIDTHS = { desktop: 1280, tablet: 768, mobile: 375 };
  var $ = function (id) { return document.getElementById(id); };
  var esc = LK.esc;

  var state = sanitize(load(STATE_KEY)) || LK.defaultState();
  var sel = { sectionId: null, blockId: null };
  var outputKind = "design";
  var history = LK.createHistory(state);
  var editing = null; // in-place text edit in progress
  var canvas = null;

  /* ================================================================ storage */
  function load(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function store(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode */ } }
  function savedPresets() { var p = load(PRESETS_KEY); return p && typeof p === "object" && !Array.isArray(p) ? p : {}; }

  /* Validate anything that came from storage or a file. Unknown values fall back to defaults. */
  function sanitize(s) {
    if (!s || s.version !== 1 || !Array.isArray(s.sections)) return null;
    var d = LK.defaultState();
    var out = {
      version: 1,
      name: typeof s.name === "string" ? s.name.slice(0, 120) : d.name,
      preset: LK.PRESETS[s.preset] || s.preset === "custom" ? s.preset : d.preset,
      colors: Object.assign({}, d.colors),
      pairing: LK.PAIRINGS[s.pairing] ? s.pairing : d.pairing,
      density: LK.DENSITIES[s.density] ? s.density : d.density,
      radius: typeof s.radius === "number" ? Math.max(0, Math.min(24, s.radius)) : d.radius,
      columns: [1, 2, 3, 4].indexOf(s.columns) >= 0 ? s.columns : d.columns,
      maxWidth: LK.MAX_WIDTHS[s.maxWidth] ? Number(s.maxWidth) : d.maxWidth,
      lighting: LK.LIGHTING[s.lighting] ? s.lighting : d.lighting,
      material: LK.MATERIALS[s.material] ? s.material : d.material,
      shell: LK.SHELLS[s.shell] ? s.shell : d.shell,
      sections: []
    };
    LK.COLOR_ROLES.forEach(function (r) {
      var v = s.colors && s.colors[r[0]];
      if (/^#[0-9a-f]{6}$/i.test(v || "")) out.colors[r[0]] = v.toUpperCase();
    });
    s.sections.forEach(function (x) {
      if (!x || !LK.SECTIONS[x.type]) return;
      var sec = LK.makeSection(x.type);
      if (LK.SECTIONS[x.type].variants.indexOf(x.variant) >= 0) sec.variant = x.variant;
      if (typeof x.heading === "string") sec.heading = x.heading.slice(0, 200);
      if (typeof x.notes === "string") sec.notes = x.notes.slice(0, 1000);
      if (x.type === "custom") sec.columns = LK.sanitizeColumns(x.columns, sec.variant);
      else if (LK.sanitizeCopy(x.copy)) sec.copy = LK.sanitizeCopy(x.copy);
      if (LK.sanitizeArt(x.art)) sec.art = LK.sanitizeArt(x.art);
      out.sections.push(sec);
    });
    return out;
  }

  /* opts: { key: coalescing key for history, noHistory, keepEditor, keepList } */
  function commit(opts) {
    opts = opts || {};
    store(STATE_KEY, state);
    if (!opts.noHistory) history.record(state, opts.key);
    render(opts);
  }

  /* ================================================================ lookups */
  function findSection(id) { for (var i = 0; i < state.sections.length; i++) if (state.sections[i].id === id) return state.sections[i]; return null; }
  function indexOf(id) { for (var i = 0; i < state.sections.length; i++) if (state.sections[i].id === id) return i; return -1; }
  function findBlock(bid) {
    if (!bid) return null;
    for (var i = 0; i < state.sections.length; i++) {
      var sec = state.sections[i];
      if (!sec.columns) continue;
      for (var c = 0; c < sec.columns.length; c++) {
        for (var j = 0; j < sec.columns[c].length; j++) {
          if (sec.columns[c][j].id === bid) return { sec: sec, col: c, idx: j, block: sec.columns[c][j] };
        }
      }
    }
    return null;
  }
  function validateSelection() {
    if (sel.blockId && !findBlock(sel.blockId)) sel.blockId = null;
    if (sel.sectionId && !findSection(sel.sectionId)) sel.sectionId = null;
  }

  /* ================================================================ operations */
  function insertionIndex() {
    // After the selected section; otherwise at the end but before a trailing footer.
    if (sel.sectionId && indexOf(sel.sectionId) >= 0) return indexOf(sel.sectionId) + 1;
    var n = state.sections.length;
    return n && state.sections[n - 1].type === "footer" ? n - 1 : n;
  }
  function moveSectionTo(id, gap) {
    var from = indexOf(id);
    if (from < 0) return;
    var s = state.sections.splice(from, 1)[0];
    if (gap > from) gap--;
    state.sections.splice(Math.max(0, Math.min(gap, state.sections.length)), 0, s);
  }
  function insertSection(sec, at) {
    state.sections.splice(Math.max(0, Math.min(at, state.sections.length)), 0, sec);
    sel = { sectionId: sec.id, blockId: null };
  }
  function removeBlock(bid) {
    var f = findBlock(bid);
    if (!f) return null;
    f.sec.columns[f.col].splice(f.idx, 1);
    return f.block;
  }
  function insertBlock(block, sectionId, col, index) {
    var sec = findSection(sectionId);
    if (!sec || !sec.columns || !sec.columns[col]) return false;
    var list = sec.columns[col];
    list.splice(Math.max(0, Math.min(index, list.length)), 0, block);
    sel = { sectionId: sec.id, blockId: block.id };
    return true;
  }
  function deleteSelected() {
    if (sel.blockId) { removeBlock(sel.blockId); sel.blockId = null; toast("Element deleted · Ctrl+Z to undo"); }
    else if (sel.sectionId) { state.sections.splice(indexOf(sel.sectionId), 1); sel.sectionId = null; toast("Section deleted · Ctrl+Z to undo"); }
    else return;
    commit();
  }
  function duplicateSelected() {
    if (sel.blockId) {
      var f = findBlock(sel.blockId);
      var dup = JSON.parse(JSON.stringify(f.block)); dup.id = LK.uid();
      insertBlock(dup, f.sec.id, f.col, f.idx + 1);
    } else if (sel.sectionId) {
      var i = indexOf(sel.sectionId);
      insertSection(LK.cloneSection(state.sections[i]), i + 1);
    } else return;
    commit();
  }
  function nudgeBlock(dir) {
    var f = findBlock(sel.blockId);
    if (!f) return;
    var to = f.idx + dir, list = f.sec.columns[f.col];
    if (to < 0 || to >= list.length) return;
    list.splice(to, 0, list.splice(f.idx, 1)[0]);
    commit();
  }

  /* Palette click: add without dragging. */
  function addLayout(layout) {
    insertSection(LK.makeCustomSection(layout), insertionIndex());
    commit();
    scrollToSection(sel.sectionId);
  }
  function addElement(kind) {
    var block = LK.makeBlock(kind);
    var f = findBlock(sel.blockId);
    var sec = sel.sectionId && findSection(sel.sectionId);
    if (f) insertBlock(block, f.sec.id, f.col, f.idx + 1);
    else if (sec && sec.type === "custom") insertBlock(block, sec.id, 0, sec.columns[0].length);
    else {
      insertSection(LK.makeCustomSection("1", [block]), insertionIndex());
      sel.blockId = block.id;
    }
    commit();
    scrollToSection(sel.sectionId);
  }

  /* Canvas drop. */
  function onDrop(payload, target) {
    if (target.kind === "gap") {
      if (payload.type === "section") moveSectionTo(payload.id, target.index);
      else if (payload.type === "layout") insertSection(LK.makeCustomSection(payload.layout), target.index);
      else if (payload.type === "element" || payload.type === "block") {
        var block = payload.type === "element" ? LK.makeBlock(payload.kind) : removeBlock(payload.id);
        if (!block) return;
        insertSection(LK.makeCustomSection("1", [block]), target.index);
        sel.blockId = block.id;
      }
    } else if (target.kind === "column") {
      if (payload.type === "element") insertBlock(LK.makeBlock(payload.kind), target.sectionId, target.col, target.index);
      else if (payload.type === "block") {
        var moved = removeBlock(payload.id);
        if (moved) insertBlock(moved, target.sectionId, target.col, target.index);
      }
    }
    commit();
  }

  /* ================================================================ rendering */
  function render(opts) {
    opts = opts || {};
    validateSelection();
    renderControls();
    if (!opts.keepList) renderSectionList();
    renderInspector(opts.keepEditor);
    renderPreview();
    $("undo").disabled = !history.canUndo();
    $("redo").disabled = !history.canRedo();
  }

  function renderPreview() {
    LK.renderPreview(state, $("preview"), sel);
    var p = LK.PAIRINGS[state.pairing];
    var link = $("preview-fonts");
    var href = p.google ? "https://fonts.googleapis.com/css2?" + p.google + "&display=swap" : "";
    if (link.getAttribute("href") !== href) link.setAttribute("href", href);
    $("stage-meta").textContent = LK.SHELLS[state.shell].label + " · " + state.sections.length + " sections · " + (state.preset === "custom" ? "Custom" : LK.PRESETS[state.preset].label) + " · " + p.label;
    if (canvas) canvas.refresh();
  }

  function sectionSummary(s) {
    if (s.type !== "custom") return s.variant + " · " + s.heading;
    var first = null;
    (s.columns || []).some(function (col) { return col.some(function (b) { if (b.text) { first = b.text; return true; } return false; }); });
    return LK.LAYOUTS[s.variant].label + (first ? " · " + first : "");
  }

  function renderSectionList() {
    var list = $("section-list");
    list.innerHTML = state.sections.map(function (s, i) {
      var last = i === state.sections.length - 1, label = esc(LK.SECTIONS[s.type].label);
      return '<li class="section-item' + (s.id === sel.sectionId ? " is-selected" : "") + '" draggable="true" data-id="' + esc(s.id) + '">' +
        '<span class="grip" aria-hidden="true">⋮⋮</span>' +
        '<button class="section-select" data-act="select" aria-pressed="' + (s.id === sel.sectionId) + '" title="Alt+↑/↓ to move">' +
        "<strong>" + label + '</strong><small title="' + esc(sectionSummary(s)) + '">' + esc(sectionSummary(s)) + "</small></button>" +
        '<button class="icon-btn" data-act="up" aria-label="Move ' + label + ' up"' + (i === 0 ? " disabled" : "") + ">↑</button>" +
        '<button class="icon-btn" data-act="down" aria-label="Move ' + label + ' down"' + (last ? " disabled" : "") + ">↓</button>" +
        '<button class="icon-btn" data-act="remove" aria-label="Remove ' + label + '">×</button></li>';
    }).join("") || '<li class="empty-list">No sections yet. Add a layout above.</li>';
  }

  function options(pairs, current) {
    return pairs.map(function (p) { return '<option value="' + esc(p[0]) + '"' + (String(p[0]) === String(current) ? " selected" : "") + ">" + esc(p[1]) + "</option>"; }).join("");
  }

  function renderInspector(keep) {
    var f = findBlock(sel.blockId);
    var sec = !f && sel.sectionId && findSection(sel.sectionId);
    $("block-editor").hidden = !f;
    $("section-editor").hidden = !sec;
    if (keep) return;
    if (sec) {
      var custom = sec.type === "custom";
      $("sec-heading-label").textContent = custom ? "Name (shown in the section list)" : "Heading";
      $("sec-variant-label").textContent = custom ? "Layout" : "Variant";
      $("sec-heading").value = sec.heading;
      $("sec-notes").value = sec.notes;
      $("sec-variant").innerHTML = custom
        ? options(Object.keys(LK.LAYOUTS).map(function (k) { return [k, LK.LAYOUTS[k].label + " (" + k + ")"]; }), sec.variant)
        : options(LK.SECTIONS[sec.type].variants.filter(function (v) {
          return v !== "glass" || state.shell === "mobile" || sec.variant === v;
        }).map(function (v) { return [v, v === "glass" ? "Floating glass (mobile)" : v]; }), sec.variant);
    }
    if (f) {
      var b = f.block, h = "";
      $("block-title").textContent = LK.BLOCKS[b.kind].label;
      if (b.kind === "heading") {
        h += '<label class="field"><span>Text</span><input type="text" data-f="text" value="' + esc(b.text) + '"></label>';
        h += '<label class="field"><span>Level</span><select data-f="level">' + options([[2, "H2 · section heading"], [3, "H3 · sub-heading"]], b.level) + "</select></label>";
      } else if (b.kind === "text") {
        h += '<label class="field"><span>Text</span><textarea rows="4" data-f="text">' + esc(b.text) + "</textarea></label>";
      } else if (b.kind === "button") {
        h += '<label class="field"><span>Label</span><input type="text" data-f="text" value="' + esc(b.text) + '"></label>';
        h += '<label class="field"><span>Style</span><select data-f="style">' + options([["primary", "Primary (accent)"], ["secondary", "Secondary (outline)"]], b.style) + "</select></label>";
      } else if (b.kind === "image") {
        h += '<label class="field"><span>Caption / what goes here</span><input type="text" data-f="caption" value="' + esc(b.caption) + '"></label>';
        h += '<label class="field"><span>Aspect ratio</span><select data-f="ratio">' + options(LK.RATIOS.map(function (r) { return [r, r]; }), b.ratio) + "</select></label>";
      } else if (b.kind === "list") {
        h += '<label class="field"><span>Items, one per line</span><textarea rows="5" data-f="items">' + esc((b.items || []).join("\n")) + "</textarea></label>";
      } else if (b.kind === "divider") {
        h += '<p class="hint">A 1px rule in the border color.</p>';
      }
      $("block-fields").innerHTML = h;
      var colList = f.sec.columns[f.col];
      $("blk-up").disabled = f.idx === 0;
      $("blk-down").disabled = f.idx === colList.length - 1;
    }
  }

  function segButtons(el, opts, current) {
    el.innerHTML = opts.map(function (o) {
      return '<button type="button" role="radio" data-v="' + esc(o[0]) + '" aria-checked="' + (String(o[0]) === String(current)) + '">' + esc(o[1]) + "</button>";
    }).join("");
  }

  function renderControls() {
    if (document.activeElement !== $("project-name")) $("project-name").value = state.name;
    segButtons($("shell"), Object.keys(LK.SHELLS).map(function (k) { return [k, LK.SHELLS[k].short]; }), state.shell);
    $("preset-grid").innerHTML = Object.keys(LK.PRESETS).map(function (k) {
      var c = LK.PRESETS[k].colors;
      return '<button type="button" class="preset-opt" role="radio" data-v="' + k + '" aria-checked="' + (state.preset === k) + '">' +
        '<span class="preset-chip" aria-hidden="true"><i style="background:' + c.bg + '"></i><i style="background:' + c.text + '"></i><i style="background:' + c.accent + '"></i></span>' +
        esc(LK.PRESETS[k].label) + "</button>";
    }).join("") + (state.preset === "custom" ? '<button type="button" class="preset-opt" role="radio" aria-checked="true" disabled>Custom</button>' : "");
    $("swatches").innerHTML = LK.COLOR_ROLES.map(function (r) {
      return '<label class="swatch"><input type="color" data-role="' + r[0] + '" value="' + state.colors[r[0]].toLowerCase() + '"><span>' + r[1] + "<code>" + state.colors[r[0]] + "</code></span></label>";
    }).join("");
    $("pairing").innerHTML = options(Object.keys(LK.PAIRINGS).map(function (k) { return [k, LK.PAIRINGS[k].label]; }), state.pairing);
    segButtons($("density"), Object.keys(LK.DENSITIES).map(function (k) { return [k, LK.DENSITIES[k].label]; }), state.density);
    $("radius").value = state.radius;
    $("radius-out").textContent = state.radius + "px";
    segButtons($("columns"), [[1, "1"], [2, "2"], [3, "3"], [4, "4"]], state.columns);
    $("max-width").innerHTML = options(Object.keys(LK.MAX_WIDTHS).map(function (k) { return [k, LK.MAX_WIDTHS[k]]; }), state.maxWidth);
    $("lighting").innerHTML = options(Object.keys(LK.LIGHTING).map(function (k) { return [k, LK.LIGHTING[k]]; }), state.lighting);
    $("material").innerHTML = options(Object.keys(LK.MATERIALS).map(function (k) { return [k, LK.MATERIALS[k]]; }), state.material);
    renderPresetList();
  }

  function renderPresetList() {
    var p = savedPresets(), names = Object.keys(p).sort();
    $("preset-list").innerHTML = names.length ? names.map(function (n) {
      return '<li><button class="load" data-name="' + esc(n) + '">' + esc(n) + '</button><button class="icon-btn" data-del="' + esc(n) + '" aria-label="Delete preset ' + esc(n) + '">×</button></li>';
    }).join("") : '<li class="empty">No saved presets yet.</li>';
  }

  function renderPalette() {
    $("layout-chips").innerHTML = Object.keys(LK.LAYOUTS).map(function (k) {
      var bars = k.split(":").map(function (w) { return '<i style="flex:' + w + '"></i>'; }).join("");
      return '<button type="button" class="chip" data-layout="' + k + '" title="' + esc(LK.LAYOUTS[k].label) + ': drag onto the page, or click to add">' +
        '<span class="chip-cols" aria-hidden="true">' + bars + "</span><span>" + k + "</span></button>";
    }).join("");
    var glyph = { heading: "H", text: "¶", button: "▭", image: "▨", list: "≡", divider: "—" };
    $("element-chips").innerHTML = Object.keys(LK.BLOCKS).map(function (k) {
      return '<button type="button" class="chip" data-kind="' + k + '" title="' + LK.BLOCKS[k].label + ': drag into a column, or click to add">' +
        '<span class="chip-glyph" aria-hidden="true">' + glyph[k] + "</span><span>" + LK.BLOCKS[k].label + "</span></button>";
    }).join("");
  }

  /* ================================================================ helpers */
  function slug(s) { return (s || "design").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "design"; }
  function download(name, text, type) {
    var url = URL.createObjectURL(new Blob([text], { type: type || "text/plain" }));
    var a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function copy(text, label) {
    var done = function () { toast(label + " copied"); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { toast("Copy failed. Select the text and copy it manually."); }
      ta.remove();
    }
  }
  var toastTimer;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }
  function scrollToSection(id) {
    var el = id && $("preview").querySelector('.lk-block[data-id="' + id + '"]');
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function select(sectionId, blockId, scroll) {
    if (editing) finishEdit(true);
    sel = { sectionId: sectionId, blockId: blockId || null };
    render({});
    if (scroll) scrollToSection(sectionId);
  }
  function editingTarget(el) { return el.closest('[contenteditable="true"], [contenteditable="plaintext-only"]'); }
  function isTyping(el) { return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)); }

  /* ================================================================ in-place text editing */
  function startEdit(el) {
    if (editing) finishEdit(true);
    var blockEl = el.closest(".lk-blk"), sectionEl = el.closest(".lk-block");
    editing = { el: el, original: el.textContent, field: el.dataset.edit, key: el.dataset.key, sectionId: sectionEl.dataset.id, blockId: blockEl ? blockEl.dataset.bid : null, i: Number(el.dataset.i) };
    sel = { sectionId: editing.sectionId, blockId: editing.blockId };
    el.contentEditable = "plaintext-only";
    if (el.contentEditable !== "plaintext-only") el.contentEditable = "true"; // older Firefox
    el.focus();
    var range = document.createRange(); range.selectNodeContents(el);
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(range);
    $("preview").querySelectorAll(".is-selected").forEach(function (x) { x.classList.remove("is-selected"); });
    (blockEl || sectionEl).classList.add("is-selected");
    renderInspector(false);
    el.addEventListener("input", onEditInput);
    el.addEventListener("keydown", onEditKey);
    el.addEventListener("blur", onEditBlur);
  }
  function applyEditText(e, text) {
    var s = findSection(e.sectionId);
    if (e.field === "heading") { if (s) s.heading = text; return; }
    if (e.field === "copy") { if (s) { s.copy = s.copy || {}; s.copy[e.key] = text; } return; }
    var f = findBlock(e.blockId); if (!f) return;
    if (e.field === "block") f.block.text = text;
    else if (e.field === "caption") f.block.caption = text;
    else if (e.field === "item") f.block.items[e.i] = text;
  }
  function editKey(e) { return "edit:" + (e.blockId || e.sectionId) + ":" + e.field + ":" + (e.key || e.i || 0); }
  function onEditInput() {
    applyEditText(editing, editing.el.textContent.replace(/\s*\n\s*/g, " "));
    store(STATE_KEY, state);
    history.record(state, editKey(editing));
  }
  function onEditKey(e) {
    if (e.key === "Enter") { e.preventDefault(); editing.el.blur(); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finishEdit(false); }
  }
  function onEditBlur() { finishEdit(true); }
  function finishEdit(keep) {
    if (!editing) return;
    var e = editing; editing = null;
    e.el.removeEventListener("input", onEditInput);
    e.el.removeEventListener("keydown", onEditKey);
    e.el.removeEventListener("blur", onEditBlur);
    e.el.removeAttribute("contenteditable");
    if (!keep) applyEditText(e, e.original);
    if (keep && e.field === "copy") { // an emptied field goes back to the sample text
      var cs = findSection(e.sectionId);
      if (cs && cs.copy && !String(cs.copy[e.key] || "").trim()) { delete cs.copy[e.key]; if (!Object.keys(cs.copy).length) delete cs.copy; }
    }
    if (keep && e.field === "item") {
      var f = findBlock(e.blockId);
      if (f && !f.block.items[e.i].trim() && f.block.items.length > 1) f.block.items.splice(e.i, 1);
    }
    commit({ key: editKey(e) });
  }

  /* ================================================================ canvas + drag */
  canvas = LK.createCanvas({
    wrap: $("frame-wrap"), sizer: $("sizer"), frame: $("frame"),
    onChange: function (c) {
      $("zoom-level").textContent = Math.round(c.zoom * 100) + "%";
      $("zoom-fit-width").setAttribute("aria-pressed", String(c.mode === "fit-width"));
      $("zoom-fit-page").setAttribute("aria-pressed", String(c.mode === "fit-page"));
    }
  });
  var dnd = LK.createDnd({ preview: $("preview"), wrap: $("frame-wrap"), onDrop: onDrop });

  $("zoom-in").addEventListener("click", function () { canvas.zoomIn(); });
  $("zoom-out").addEventListener("click", function () { canvas.zoomOut(); });
  $("zoom-level").addEventListener("click", function () { canvas.set(1); });
  $("zoom-fit-width").addEventListener("click", function () { canvas.fitWidth(); });
  $("zoom-fit-page").addEventListener("click", function () { canvas.fitPage(); });
  function setViewport(w) {
    $("viewport").querySelectorAll("[data-w]").forEach(function (x) { x.setAttribute("aria-checked", String(x.dataset.w === w)); });
    canvas.setWidth(WIDTHS[w]);
  }
  $("viewport").addEventListener("click", function (e) {
    var b = e.target.closest("[data-w]"); if (b) setViewport(b.dataset.w);
  });

  /* Palette: drag onto the canvas, or click to add. */
  function paletteDown(e) {
    var chip = e.target.closest(".chip"); if (!chip) return;
    if (chip.dataset.layout) dnd.start(e, { type: "layout", layout: chip.dataset.layout }, LK.LAYOUTS[chip.dataset.layout].label, chip);
    else dnd.start(e, { type: "element", kind: chip.dataset.kind }, LK.BLOCKS[chip.dataset.kind].label, chip);
  }
  function paletteClick(e) {
    var chip = e.target.closest(".chip"); if (!chip) return;
    if (chip.dataset.layout) addLayout(chip.dataset.layout); else addElement(chip.dataset.kind);
  }
  ["layout-chips", "element-chips"].forEach(function (id) {
    $(id).addEventListener("pointerdown", paletteDown);
    $(id).addEventListener("click", paletteClick);
  });

  /* Preview: select, drag, tools, double-click to edit. */
  var preview = $("preview");
  preview.addEventListener("pointerdown", function (e) {
    if (canvas.isPanning() || editingTarget(e.target)) return;
    var grab = e.target.closest(".lk-grab");
    if (grab) {
      var sid = grab.closest(".lk-block").dataset.id;
      return dnd.start(e, { type: "section", id: sid }, LK.SECTIONS[findSection(sid).type].label, grab.closest(".lk-block"));
    }
    if (e.target.closest(".lk-tools")) return;
    var blk = e.target.closest(".lk-blk");
    if (blk) dnd.start(e, { type: "block", id: blk.dataset.bid }, blk.dataset.kind, blk);
  });
  preview.addEventListener("click", function (e) {
    if (editingTarget(e.target)) return;
    if (e.target.closest("a")) e.preventDefault();
    var tool = e.target.closest("[data-tool]");
    var blockEl = e.target.closest(".lk-block");
    if (tool && blockEl) {
      var id = blockEl.dataset.id, i = indexOf(id);
      sel = { sectionId: id, blockId: null };
      if (tool.dataset.tool === "up" && i > 0) { moveSectionTo(id, i - 1); commit(); }
      else if (tool.dataset.tool === "down" && i < state.sections.length - 1) { moveSectionTo(id, i + 2); commit(); }
      else if (tool.dataset.tool === "dup") duplicateSelected();
      else if (tool.dataset.tool === "del") deleteSelected();
      else render({});
      return;
    }
    if (!blockEl) return;
    // Replacing the preview between clicks prevents the browser's dblclick.
    var blk = e.target.closest(".lk-blk");
    sel = { sectionId: blockEl.dataset.id, blockId: blk ? blk.dataset.bid : null };
    preview.querySelectorAll(".is-selected").forEach(function (el) { el.classList.remove("is-selected"); });
    blockEl.classList.add("is-selected");
    if (blk) blk.classList.add("is-selected");
    renderSectionList();
    renderInspector(false);
  });
  preview.addEventListener("dblclick", function (e) {
    var el = e.target.closest("[data-edit]");
    if (el && !el.isContentEditable) { e.preventDefault(); startEdit(el); }
  });
  $("frame-wrap").addEventListener("click", function (e) {
    if (e.target === $("frame-wrap") || e.target === $("sizer")) select(null, null);
  });

  /* ================================================================ sidebar section list */
  var list = $("section-list");
  list.addEventListener("click", function (e) {
    var btn = e.target.closest("button"); if (!btn) return;
    var id = btn.closest(".section-item").dataset.id, i = indexOf(id), act = btn.dataset.act;
    if (act === "select") return select(id, null, true);
    if (act === "up" && i > 0) moveSectionTo(id, i - 1);
    if (act === "down") moveSectionTo(id, i + 2);
    if (act === "remove") { state.sections.splice(i, 1); toast("Section removed · Ctrl+Z to undo"); }
    commit();
    if (act === "up" || act === "down") {
      var b = list.querySelector('[data-id="' + id + '"] [data-act="' + act + '"]');
      (b && !b.disabled ? b : list.querySelector('[data-id="' + id + '"] [data-act="select"]')).focus();
    }
  });
  list.addEventListener("keydown", function (e) {
    if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
    var item = e.target.closest(".section-item"); if (!item) return;
    e.preventDefault();
    var i = indexOf(item.dataset.id);
    if (e.key === "ArrowUp" && i === 0) return;
    moveSectionTo(item.dataset.id, e.key === "ArrowUp" ? i - 1 : i + 2);
    commit();
    var again = list.querySelector('[data-id="' + item.dataset.id + '"] [data-act="select"]');
    if (again) again.focus();
  });
  var dragId = null;
  function clearDrop() { list.querySelectorAll(".drop-before,.drop-after").forEach(function (el) { el.classList.remove("drop-before", "drop-after"); }); }
  list.addEventListener("dragstart", function (e) {
    var item = e.target.closest(".section-item"); if (!item) return;
    dragId = item.dataset.id; item.classList.add("is-dragging");
    e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", dragId);
  });
  list.addEventListener("dragover", function (e) {
    if (!dragId) return;
    var item = e.target.closest(".section-item"); if (!item) return;
    e.preventDefault(); e.dataTransfer.dropEffect = "move"; clearDrop();
    if (item.dataset.id === dragId) return;
    var r = item.getBoundingClientRect();
    item.classList.add(e.clientY < r.top + r.height / 2 ? "drop-before" : "drop-after");
  });
  list.addEventListener("drop", function (e) {
    if (!dragId) return;
    e.preventDefault();
    var item = e.target.closest(".section-item");
    if (item && item.dataset.id !== dragId) {
      moveSectionTo(dragId, indexOf(item.dataset.id) + (item.classList.contains("drop-before") ? 0 : 1));
      commit();
    }
    clearDrop();
  });
  list.addEventListener("dragend", function () {
    dragId = null; clearDrop();
    list.querySelectorAll(".is-dragging").forEach(function (el) { el.classList.remove("is-dragging"); });
  });

  function sectionOptions(app) {
    return Object.keys(LK.SECTIONS).filter(function (k) { return k !== "custom" && !LK.SECTIONS[k].app === !app; })
      .map(function (k) { return '<option value="' + k + '">' + LK.SECTIONS[k].label + "</option>"; }).join("");
  }
  $("add-type").innerHTML = '<optgroup label="Website sections">' + sectionOptions(false) + '</optgroup><optgroup label="App sections">' + sectionOptions(true) + "</optgroup>";
  $("add-section").addEventListener("click", function () {
    insertSection(LK.makeSection($("add-type").value), insertionIndex());
    commit();
    scrollToSection(sel.sectionId);
  });

  /* ================================================================ inspector */
  $("sec-heading").addEventListener("input", function (e) { var s = findSection(sel.sectionId); if (s) { s.heading = e.target.value; commit({ keepEditor: true, key: "sec-heading:" + s.id }); } });
  $("sec-notes").addEventListener("input", function (e) { var s = findSection(sel.sectionId); if (s) { s.notes = e.target.value; commit({ keepEditor: true, key: "sec-notes:" + s.id }); } });
  $("sec-variant").addEventListener("change", function (e) {
    var s = findSection(sel.sectionId); if (!s) return;
    if (s.type === "custom") LK.setLayout(s, e.target.value); else s.variant = e.target.value;
    commit({ keepEditor: true });
  });
  $("block-fields").addEventListener("input", function (e) {
    var f = findBlock(sel.blockId), field = e.target.dataset.f; if (!f || !field) return;
    var v = e.target.value;
    if (field === "level") v = Number(v);
    if (field === "items") v = v.split("\n");
    f.block[field] = v;
    commit({ keepEditor: true, key: "blk:" + f.block.id + ":" + field });
  });
  $("blk-up").addEventListener("click", function () { nudgeBlock(-1); });
  $("blk-down").addEventListener("click", function () { nudgeBlock(1); });
  $("blk-dup").addEventListener("click", duplicateSelected);
  $("blk-del").addEventListener("click", deleteSelected);
  $("blk-parent").addEventListener("click", function () { select(sel.sectionId, null); });

  /* ================================================================ style controls */
  $("project-name").addEventListener("input", function (e) { state.name = e.target.value; store(STATE_KEY, state); history.record(state, "name"); });
  $("preset-grid").addEventListener("click", function (e) {
    var b = e.target.closest("[data-v]"); if (!b) return;
    var p = LK.PRESETS[b.dataset.v];
    state.preset = b.dataset.v; state.colors = Object.assign({}, p.colors); state.lighting = p.lighting;
    commit();
  });
  $("swatches").addEventListener("input", function (e) {
    var role = e.target.dataset.role; if (!role) return;
    state.colors[role] = e.target.value.toUpperCase();
    state.preset = "custom";
    e.target.nextElementSibling.querySelector("code").textContent = state.colors[role];
    store(STATE_KEY, state);
    renderPreview();
  });
  $("swatches").addEventListener("change", function () { commit(); });
  $("pairing").addEventListener("change", function (e) { state.pairing = e.target.value; commit(); });
  $("shell").addEventListener("click", function (e) {
    var b = e.target.closest("[data-v]"); if (!b || b.dataset.v === state.shell) return;
    state.shell = b.dataset.v; commit();
    setViewport(state.shell === "mobile" ? "mobile" : "desktop");
  });
  $("density").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) { state.density = b.dataset.v; commit(); } });
  $("columns").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) { state.columns = Number(b.dataset.v); commit(); } });
  $("radius").addEventListener("input", function (e) {
    state.radius = Number(e.target.value);
    $("radius-out").textContent = state.radius + "px";
    store(STATE_KEY, state);
    renderPreview();
  });
  $("radius").addEventListener("change", function () { commit(); });
  $("max-width").addEventListener("change", function (e) { state.maxWidth = Number(e.target.value); commit(); });
  $("lighting").addEventListener("change", function (e) { state.lighting = e.target.value; commit(); });
  $("material").addEventListener("change", function (e) { state.material = e.target.value; commit(); });

  /* ================================================================ templates */
  var TEMPLATES_SEEN_KEY = "layoutkit:templates-seen";
  function renderTemplates() {
    var all = Object.keys(LK.TEMPLATES);
    var site = all.filter(function (k) { return !LK.TEMPLATES[k].shell; }).concat("blank");
    var apps = all.filter(function (k) { return LK.TEMPLATES[k].shell; });
    $("template-grid").innerHTML = '<p class="tpl-group">Websites</p>' + cards(site) + '<p class="tpl-group">Apps</p>' + cards(apps);
  }
  function cards(keys) {
    return keys.map(function (k) {
      var t = LK.TEMPLATES[k] || { label: "Blank page", blurb: "No sections. Build it yourself from Add to page.", preset: state.preset, sections: [] };
      var c = LK.PRESETS[t.preset] ? LK.PRESETS[t.preset].colors : state.colors;
      var meta = k === "blank" ? "Keeps your current style" : LK.PRESETS[t.preset].label + " · " + LK.PAIRINGS[t.pairing].label + " · " + t.sections.length + " sections";
      return '<button type="button" class="tpl-opt" data-t="' + k + '"><strong><span class="preset-chip" aria-hidden="true"><i style="background:' + c.bg + '"></i><i style="background:' + c.text + '"></i><i style="background:' + c.accent + '"></i></span>' +
        esc(t.label) + "</strong><span>" + esc(t.blurb) + "</span><small>" + esc(meta) + "</small></button>";
    }).join("");
  }
  function openTemplates() { renderTemplates(); $("templates").showModal(); }
  $("open-templates").addEventListener("click", openTemplates);
  $("templates-close").addEventListener("click", function () { $("templates").close(); });
  $("templates").addEventListener("close", function () { store(TEMPLATES_SEEN_KEY, true); });
  $("template-grid").addEventListener("click", function (e) {
    var b = e.target.closest("[data-t]"); if (!b) return;
    var k = b.dataset.t, next = LK.fromTemplate(k);
    if (k === "blank") { next = JSON.parse(JSON.stringify(state)); next.sections = []; }
    state = next; sel = { sectionId: null, blockId: null };
    commit(); $("templates").close();
    setViewport(state.shell === "mobile" ? "mobile" : "desktop");
    if (canvas) canvas.fitWidth();
    toast((LK.TEMPLATES[k] ? LK.TEMPLATES[k].label : "Blank page") + " applied. Double-click any text to edit it.");
  });

  /* ================================================================ focus mode */
  function toggleFocus() {
    var on = document.querySelector(".shell").classList.toggle("is-focus");
    $("focus-canvas").setAttribute("aria-pressed", String(on));
  }
  $("focus-canvas").addEventListener("click", toggleFocus);

  $("reset").addEventListener("click", function () {
    if (!confirm("Reset to the default layout? Saved presets are kept, and you can undo this.")) return;
    state = LK.defaultState(); sel = { sectionId: null, blockId: null }; commit(); toast("Reset to default");
  });

  /* ================================================================ undo / redo + shortcuts */
  function undo() { var s = history.undo(); if (s) { state = s; store(STATE_KEY, state); render({}); } }
  function redo() { var s = history.redo(); if (s) { state = s; store(STATE_KEY, state); render({}); } }
  $("undo").addEventListener("click", undo);
  $("redo").addEventListener("click", redo);

  window.addEventListener("keydown", function (e) {
    if ($("output").open || $("templates").open || isTyping(document.activeElement)) return; // fields keep their native undo
    var mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && k === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
    else if ((mod && k === "z" && e.shiftKey) || (mod && k === "y")) { e.preventDefault(); redo(); }
    else if (mod && k === "d") { e.preventDefault(); duplicateSelected(); }
    else if (mod && (k === "=" || k === "+")) { e.preventDefault(); canvas.zoomIn(); }
    else if (mod && k === "-") { e.preventDefault(); canvas.zoomOut(); }
    else if (mod && k === "0") { e.preventDefault(); canvas.set(1); }
    else if (e.shiftKey && e.code === "Digit1") { e.preventDefault(); canvas.fitPage(); }
    else if (e.shiftKey && e.code === "Digit2") { e.preventDefault(); canvas.fitWidth(); }
    else if (e.key === "\\" && !mod) { e.preventDefault(); toggleFocus(); }
    else if ((e.key === "Delete" || e.key === "Backspace") && (sel.blockId || sel.sectionId)) { e.preventDefault(); deleteSelected(); }
    else if (e.key === "Escape" && (sel.blockId || sel.sectionId)) select(sel.blockId ? sel.sectionId : null, null);
    else if (e.key === "Enter" && sel.blockId && !mod && document.activeElement === document.body) {
      var el = preview.querySelector('.lk-blk[data-bid="' + sel.blockId + '"] [data-edit]');
      if (el) { e.preventDefault(); startEdit(el); }
    }
    else if (e.altKey && sel.blockId && (e.key === "ArrowUp" || e.key === "ArrowDown")) { e.preventDefault(); nudgeBlock(e.key === "ArrowUp" ? -1 : 1); }
  });

  /* ================================================================ saved presets */
  $("save-preset").addEventListener("click", function () {
    var name = $("preset-name").value.trim() || state.name.trim();
    if (!name) { $("preset-name").focus(); return; }
    var p = savedPresets();
    if (p[name] && !confirm('Overwrite the preset "' + name + '"?')) return;
    p[name] = JSON.parse(JSON.stringify(state));
    store(PRESETS_KEY, p);
    $("preset-name").value = "";
    renderPresetList();
    toast('Saved "' + name + '"');
  });
  $("preset-list").addEventListener("click", function (e) {
    var p = savedPresets();
    var ld = e.target.closest("[data-name]"), del = e.target.closest("[data-del]");
    if (ld && p[ld.dataset.name]) {
      var s = sanitize(p[ld.dataset.name]);
      if (!s) return toast("That preset couldn't be read");
      state = s; sel = { sectionId: null, blockId: null }; commit(); toast('Loaded "' + ld.dataset.name + '"');
    } else if (del) {
      if (!confirm('Delete the preset "' + del.dataset.del + '"?')) return;
      delete p[del.dataset.del]; store(PRESETS_KEY, p); renderPresetList();
    }
  });
  $("export-json").addEventListener("click", function () {
    download(slug(state.name) + ".layoutkit.json", JSON.stringify({ layoutkitStudio: 1, current: state, presets: savedPresets() }, null, 2), "application/json");
  });
  $("import-btn").addEventListener("click", function () { $("import-file").click(); });
  $("import-file").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var text = String(reader.result), next = null, imported = 0;
      if (/\.md$/i.test(file.name) || /layoutkit:tokens:start/.test(text)) next = LK.parseDesignMd(text);
      else {
        try {
          var data = JSON.parse(text);
          if (data && data.layoutkitStudio === 1) {
            next = sanitize(data.current);
            var p = savedPresets();
            Object.keys(data.presets || {}).forEach(function (k) { if (sanitize(data.presets[k])) { p[k] = data.presets[k]; imported++; } });
            store(PRESETS_KEY, p);
          } else if (data && data.layoutkit === 1) next = LK.fromTokens(data);
          else next = sanitize(data);
        } catch (err) { next = null; }
      }
      e.target.value = "";
      if (!next) return toast("Not a layoutkit JSON or design.md file");
      state = next; sel = { sectionId: null, blockId: null }; commit();
      toast("Imported " + file.name + (imported ? " and " + imported + " preset" + (imported > 1 ? "s" : "") : ""));
    };
    reader.readAsText(file);
  });

  /* ================================================================ export dialog */
  function outputText() { return outputKind === "design" ? LK.toDesignMd(state) : LK.toMasterPrompt(state); }
  function openOutput(kind) {
    if (editing) finishEdit(true);
    outputKind = kind;
    $("output-tabs").querySelectorAll("[data-kind]").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.kind === kind)); });
    var text = outputText();
    $("output-text").value = text;
    // Same estimate as scripts/token-budget.mjs: about 4 characters per token for English markdown.
    $("output-meta").textContent = text.split("\n").length + " lines · " + text.length.toLocaleString() + " characters · about " + Math.round(text.length / 4).toLocaleString() + " tokens";
    if (!$("output").open) $("output").showModal();
  }
  $("open-design").addEventListener("click", function () { openOutput("design"); });
  $("copy-prompt").addEventListener("click", function () { copy(LK.toMasterPrompt(state), "Master Prompt"); });
  $("output-tabs").addEventListener("click", function (e) { var b = e.target.closest("[data-kind]"); if (b) openOutput(b.dataset.kind); });
  $("output-close").addEventListener("click", function () { $("output").close(); });
  $("output").addEventListener("click", function (e) { if (e.target === $("output")) $("output").close(); });
  $("output-copy").addEventListener("click", function () { copy(outputText(), outputKind === "design" ? "design.md" : "Master Prompt"); });
  $("output-download").addEventListener("click", function () {
    if (outputKind === "design") download("design.md", outputText(), "text/markdown");
    else download(slug(state.name) + "-master-prompt.md", outputText(), "text/markdown");
  });

  renderPalette();
  render({});
  canvas.fitWidth();
  if (!load(STATE_KEY) && !load(TEMPLATES_SEEN_KEY)) openTemplates(); // first visit: pick a starting point
})();
