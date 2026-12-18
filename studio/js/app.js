/* layoutkit studio: UI controller (state, drag-and-drop, storage, export). */
(function () {
  "use strict";
  var LK = window.LK;
  var STATE_KEY = "layoutkit:state";
  var PRESETS_KEY = "layoutkit:presets";
  var $ = function (id) { return document.getElementById(id); };
  var esc = LK.esc;

  var state = load(STATE_KEY) && sanitize(load(STATE_KEY)) || LK.defaultState();
  var selectedId = null;
  var outputKind = "design";

  /* ---------- storage ---------- */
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
      out.sections.push(sec);
    });
    return out;
  }

  function commit(opts) {
    store(STATE_KEY, state);
    render(opts || {});
  }

  /* ---------- rendering ---------- */
  function render(opts) {
    renderControls();
    if (!opts.keepList) renderSectionList();
    renderEditor(opts.keepEditor);
    renderPreview();
  }

  function renderPreview() {
    LK.renderPreview(state, $("preview"), selectedId);
    var p = LK.PAIRINGS[state.pairing];
    var link = $("preview-fonts");
    var href = p.google ? "https://fonts.googleapis.com/css2?" + p.google + "&display=swap" : "";
    if (link.getAttribute("href") !== href) link.setAttribute("href", href);
    $("stage-meta").textContent = state.sections.length + " sections · " + (state.preset === "custom" ? "Custom" : LK.PRESETS[state.preset].label) + " · " + p.label;
  }

  function renderSectionList() {
    var list = $("section-list");
    list.innerHTML = state.sections.map(function (s, i) {
      var last = i === state.sections.length - 1;
      return '<li class="section-item' + (s.id === selectedId ? " is-selected" : "") + '" draggable="true" data-id="' + esc(s.id) + '">' +
        '<span class="grip" aria-hidden="true">⋮⋮</span>' +
        '<button class="section-select" data-act="select" aria-pressed="' + (s.id === selectedId) + '" title="Alt+↑/↓ to move">' +
        "<strong>" + esc(LK.SECTIONS[s.type].label) + "</strong><small>" + esc(s.variant) + " · " + esc(s.heading) + "</small></button>" +
        '<button class="icon-btn" data-act="up" aria-label="Move ' + esc(LK.SECTIONS[s.type].label) + ' up"' + (i === 0 ? " disabled" : "") + ">↑</button>" +
        '<button class="icon-btn" data-act="down" aria-label="Move ' + esc(LK.SECTIONS[s.type].label) + ' down"' + (last ? " disabled" : "") + ">↓</button>" +
        '<button class="icon-btn" data-act="remove" aria-label="Remove ' + esc(LK.SECTIONS[s.type].label) + '">×</button></li>';
    }).join("");
  }

  function renderEditor(keep) {
    var sec = find(selectedId);
    $("section-editor").hidden = !sec;
    if (!sec || keep) return;
    $("sec-heading").value = sec.heading;
    $("sec-notes").value = sec.notes;
    $("sec-variant").innerHTML = LK.SECTIONS[sec.type].variants.map(function (v) {
      return "<option" + (v === sec.variant ? " selected" : "") + ">" + v + "</option>";
    }).join("");
  }

  function segButtons(el, options, current) {
    el.innerHTML = options.map(function (o) {
      return '<button type="button" role="radio" data-v="' + esc(o[0]) + '" aria-checked="' + (String(o[0]) === String(current)) + '">' + esc(o[1]) + "</button>";
    }).join("");
  }

  function renderControls() {
    $("project-name").value = state.name;
    $("preset-grid").innerHTML = Object.keys(LK.PRESETS).map(function (k) {
      var c = LK.PRESETS[k].colors;
      return '<button type="button" class="preset-opt" role="radio" data-v="' + k + '" aria-checked="' + (state.preset === k) + '">' +
        '<span class="preset-chip" aria-hidden="true"><i style="background:' + c.bg + '"></i><i style="background:' + c.text + '"></i><i style="background:' + c.accent + '"></i></span>' +
        esc(LK.PRESETS[k].label) + "</button>";
    }).join("") + (state.preset === "custom" ? '<button type="button" class="preset-opt" role="radio" aria-checked="true" disabled>Custom</button>' : "");

    $("swatches").innerHTML = LK.COLOR_ROLES.map(function (r) {
      return '<label class="swatch"><input type="color" data-role="' + r[0] + '" value="' + state.colors[r[0]].toLowerCase() + '"><span>' + r[1] + "<code>" + state.colors[r[0]] + "</code></span></label>";
    }).join("");

    $("pairing").innerHTML = Object.keys(LK.PAIRINGS).map(function (k) {
      return '<option value="' + k + '"' + (k === state.pairing ? " selected" : "") + ">" + esc(LK.PAIRINGS[k].label) + "</option>";
    }).join("");
    segButtons($("density"), Object.keys(LK.DENSITIES).map(function (k) { return [k, LK.DENSITIES[k].label]; }), state.density);
    $("radius").value = state.radius;
    $("radius-out").textContent = state.radius + "px";
    segButtons($("columns"), [[1, "1"], [2, "2"], [3, "3"], [4, "4"]], state.columns);
    $("max-width").innerHTML = Object.keys(LK.MAX_WIDTHS).map(function (k) {
      return '<option value="' + k + '"' + (Number(k) === state.maxWidth ? " selected" : "") + ">" + LK.MAX_WIDTHS[k] + "</option>";
    }).join("");
    $("lighting").innerHTML = Object.keys(LK.LIGHTING).map(function (k) {
      return '<option value="' + k + '"' + (k === state.lighting ? " selected" : "") + ">" + LK.LIGHTING[k] + "</option>";
    }).join("");
    $("material").innerHTML = Object.keys(LK.MATERIALS).map(function (k) {
      return '<option value="' + k + '"' + (k === state.material ? " selected" : "") + ">" + LK.MATERIALS[k] + "</option>";
    }).join("");
    renderPresetList();
  }

  function renderPresetList() {
    var p = savedPresets(), names = Object.keys(p).sort();
    $("preset-list").innerHTML = names.length ? names.map(function (n) {
      return '<li><button class="load" data-name="' + esc(n) + '">' + esc(n) + '</button><button class="icon-btn" data-del="' + esc(n) + '" aria-label="Delete preset ' + esc(n) + '">×</button></li>';
    }).join("") : '<li class="empty">No saved presets yet.</li>';
  }

  /* ---------- helpers ---------- */
  function find(id) { for (var i = 0; i < state.sections.length; i++) if (state.sections[i].id === id) return state.sections[i]; return null; }
  function indexOf(id) { for (var i = 0; i < state.sections.length; i++) if (state.sections[i].id === id) return i; return -1; }
  function move(from, to) {
    if (from < 0 || to < 0 || to >= state.sections.length || from === to) return;
    var s = state.sections.splice(from, 1)[0];
    state.sections.splice(to, 0, s);
  }
  function slug(s) { return (s || "design").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "design"; }
  function download(name, text, type) {
    var url = URL.createObjectURL(new Blob([text], { type: type || "text/plain" }));
    var a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function copy(text, label) {
    var done = function () { toast(label + " copied"); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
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
  function select(id, scroll) {
    selectedId = id;
    render({});
    if (scroll) {
      var el = $("preview").querySelector('[data-id="' + id + '"]');
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---------- section list events ---------- */
  var list = $("section-list");
  list.addEventListener("click", function (e) {
    var btn = e.target.closest("button"); if (!btn) return;
    var id = btn.closest(".section-item").dataset.id, i = indexOf(id);
    var act = btn.dataset.act;
    if (act === "select") return select(id, true);
    if (act === "up") move(i, i - 1);
    if (act === "down") move(i, i + 1);
    if (act === "remove") {
      state.sections.splice(i, 1);
      if (selectedId === id) selectedId = null;
      toast("Section removed");
    }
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
    move(i, e.key === "ArrowUp" ? i - 1 : i + 1);
    commit();
    var again = list.querySelector('[data-id="' + item.dataset.id + '"] [data-act="select"]');
    if (again) again.focus();
  });

  /* Native HTML5 drag-and-drop with an insertion line. */
  var dragId = null;
  function clearDrop() { list.querySelectorAll(".drop-before,.drop-after").forEach(function (el) { el.classList.remove("drop-before", "drop-after"); }); }
  list.addEventListener("dragstart", function (e) {
    var item = e.target.closest(".section-item"); if (!item) return;
    dragId = item.dataset.id;
    item.classList.add("is-dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", dragId);
  });
  list.addEventListener("dragover", function (e) {
    if (!dragId) return;
    var item = e.target.closest(".section-item"); if (!item) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    clearDrop();
    if (item.dataset.id === dragId) return;
    var r = item.getBoundingClientRect();
    item.classList.add(e.clientY < r.top + r.height / 2 ? "drop-before" : "drop-after");
  });
  list.addEventListener("drop", function (e) {
    if (!dragId) return;
    e.preventDefault();
    var item = e.target.closest(".section-item");
    if (item && item.dataset.id !== dragId) {
      var before = item.classList.contains("drop-before");
      var from = indexOf(dragId);
      var s = state.sections.splice(from, 1)[0];
      var to = indexOf(item.dataset.id) + (before ? 0 : 1);
      state.sections.splice(to, 0, s);
      commit();
    }
    clearDrop();
  });
  list.addEventListener("dragend", function () {
    dragId = null; clearDrop();
    list.querySelectorAll(".is-dragging").forEach(function (el) { el.classList.remove("is-dragging"); });
  });

  /* ---------- add section ---------- */
  $("add-type").innerHTML = Object.keys(LK.SECTIONS).map(function (k) { return '<option value="' + k + '">' + LK.SECTIONS[k].label + "</option>"; }).join("");
  $("add-section").addEventListener("click", function () {
    var sec = LK.makeSection($("add-type").value);
    var at = selectedId ? indexOf(selectedId) + 1 : state.sections.length;
    if (!selectedId && state.sections.length && state.sections[at - 1].type === "footer") at -= 1; // keep footer last
    state.sections.splice(at, 0, sec);
    selectedId = sec.id;
    commit();
    select(sec.id, true);
  });

  /* ---------- section editor ---------- */
  $("sec-heading").addEventListener("input", function (e) { var s = find(selectedId); if (s) { s.heading = e.target.value; commit({ keepEditor: true }); } });
  $("sec-notes").addEventListener("input", function (e) { var s = find(selectedId); if (s) { s.notes = e.target.value; commit({ keepEditor: true }); } });
  $("sec-variant").addEventListener("change", function (e) { var s = find(selectedId); if (s) { s.variant = e.target.value; commit({ keepEditor: true }); } });

  /* ---------- preview selection ---------- */
  $("preview").addEventListener("click", function (e) {
    var a = e.target.closest("a, summary"); if (a && a.tagName === "A") e.preventDefault();
    var block = e.target.closest(".lk-block");
    if (block) select(block.dataset.id, false);
  });

  /* ---------- style controls ---------- */
  $("project-name").addEventListener("input", function (e) { state.name = e.target.value; store(STATE_KEY, state); });
  $("preset-grid").addEventListener("click", function (e) {
    var b = e.target.closest("[data-v]"); if (!b) return;
    var p = LK.PRESETS[b.dataset.v];
    state.preset = b.dataset.v;
    state.colors = Object.assign({}, p.colors);
    state.lighting = p.lighting;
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
  $("density").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) { state.density = b.dataset.v; commit(); } });
  $("columns").addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) { state.columns = Number(b.dataset.v); commit(); } });
  $("radius").addEventListener("input", function (e) {
    state.radius = Number(e.target.value);
    $("radius-out").textContent = state.radius + "px";
    store(STATE_KEY, state);
    renderPreview();
  });
  $("max-width").addEventListener("change", function (e) { state.maxWidth = Number(e.target.value); commit(); });
  $("lighting").addEventListener("change", function (e) { state.lighting = e.target.value; commit(); });
  $("material").addEventListener("change", function (e) { state.material = e.target.value; commit(); });

  $("viewport").addEventListener("click", function (e) {
    var b = e.target.closest("[data-w]"); if (!b) return;
    $("frame").dataset.w = b.dataset.w;
    $("viewport").querySelectorAll("[data-w]").forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); });
  });

  $("reset").addEventListener("click", function () {
    if (!confirm("Reset to the default layout? Saved presets are kept.")) return;
    state = LK.defaultState(); selectedId = null; commit(); toast("Reset to default");
  });

  /* ---------- saved presets ---------- */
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
    var load = e.target.closest("[data-name]"), del = e.target.closest("[data-del]");
    if (load && p[load.dataset.name]) {
      var s = sanitize(p[load.dataset.name]);
      if (!s) return toast("That preset couldn't be read");
      state = s; selectedId = null; commit(); toast('Loaded "' + load.dataset.name + '"');
    } else if (del) {
      if (!confirm('Delete the preset "' + del.dataset.del + '"?')) return;
      delete p[del.dataset.del]; store(PRESETS_KEY, p); renderPresetList();
    }
  });
  $("export-json").addEventListener("click", function () {
    var bundle = { layoutkitStudio: 1, current: state, presets: savedPresets() };
    download(slug(state.name) + ".layoutkit.json", JSON.stringify(bundle, null, 2), "application/json");
  });
  $("import-btn").addEventListener("click", function () { $("import-file").click(); });
  $("import-file").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var text = String(reader.result), next = null, imported = 0;
      if (/\.md$/i.test(file.name) || /layoutkit:tokens:start/.test(text)) {
        next = LK.parseDesignMd(text);
      } else {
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
      state = next; selectedId = null; commit();
      toast("Imported " + file.name + (imported ? " and " + imported + " preset" + (imported > 1 ? "s" : "") : ""));
    };
    reader.readAsText(file);
  });

  /* ---------- export dialog ---------- */
  function outputText() { return outputKind === "design" ? LK.toDesignMd(state) : LK.toMasterPrompt(state); }
  function openOutput(kind) {
    outputKind = kind;
    $("output-tabs").querySelectorAll("[data-kind]").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.kind === kind)); });
    var text = outputText();
    $("output-text").value = text;
    $("output-meta").textContent = text.split("\n").length + " lines · " + text.length.toLocaleString() + " characters";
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

  commit();
})();
