/* layoutkit studio: pointer-based drag and drop for the preview canvas.
   Pointer events (not HTML5 DnD) so hit-testing stays correct at any zoom level.

   Payloads:  { type: "section", id } | { type: "layout", layout } |
              { type: "element", kind } | { type: "block", id }
   Targets:   { kind: "gap", index }                      between sections
              { kind: "column", sectionId, col, index }   inside a custom section column */
(function () {
  "use strict";
  var LK = (window.LK = window.LK || {});
  var THRESHOLD = 5, EDGE = 56, SPEED = 14;

  LK.createDnd = function (opts) {
    var preview = opts.preview, wrap = opts.wrap;
    var line = document.createElement("div"); line.className = "dnd-line"; line.hidden = true;
    var ghost = document.createElement("div"); ghost.className = "dnd-ghost"; ghost.hidden = true;
    document.body.appendChild(line); document.body.appendChild(ghost);
    var drag = null, scrollRaf = 0;

    function sectionGap(y) {
      var blocks = preview.querySelectorAll(".lk-block");
      var pr = preview.getBoundingClientRect();
      if (!blocks.length) return { target: { kind: "gap", index: 0 }, rect: { left: pr.left, width: pr.width, top: pr.top + 12 } };
      // An app sidebar sits beside the other sections, not between them, so it's never a drop gap.
      var stacked = [].filter.call(blocks, function (b) { return !b.classList.contains("lk-block-aside"); });
      if (!stacked.length) return { target: { kind: "gap", index: blocks.length }, rect: { left: pr.left, width: pr.width, top: pr.top + 12 } };
      var hit = null;
      for (var i = 0; i < stacked.length; i++) {
        var r = stacked[i].getBoundingClientRect();
        if (y < r.top + r.height / 2) { hit = stacked[i]; break; }
      }
      var idx = hit ? [].indexOf.call(blocks, hit) : blocks.length;
      var lane = (hit || stacked[stacked.length - 1]).getBoundingClientRect();
      var edge = hit ? lane.top : lane.bottom;
      return { target: { kind: "gap", index: idx }, rect: { left: lane.left, width: lane.width, top: edge } };
    }

    function columnSlot(col, y, excludeId) {
      var items = [].filter.call(col.querySelectorAll(":scope > .lk-blk"), function (el) { return el.dataset.bid !== excludeId; });
      var cr = col.getBoundingClientRect();
      var idx = items.length, top;
      for (var i = 0; i < items.length; i++) {
        var r = items[i].getBoundingClientRect();
        if (y < r.top + r.height / 2) { idx = i; break; }
      }
      if (!items.length) top = cr.top + cr.height / 2;
      else if (idx < items.length) top = items[idx].getBoundingClientRect().top - 6;
      else top = items[items.length - 1].getBoundingClientRect().bottom + 6;
      // The dragged block is excluded, so idx is its index after removal, which is
      // exactly what moveBlock expects (it removes first, then inserts).
      return {
        target: { kind: "column", sectionId: col.closest(".lk-block").dataset.id, col: Number(col.dataset.col), index: idx },
        rect: { left: cr.left, width: cr.width, top: top }
      };
    }

    function hit(x, y) {
      var p = drag.payload;
      var wr = wrap.getBoundingClientRect();
      if (x < wr.left || x > wr.right || y < wr.top || y > wr.bottom) return null;
      if (p.type === "element" || p.type === "block") {
        var el = document.elementFromPoint(x, y);
        var col = el && el.closest && el.closest(".lk-col");
        if (col && preview.contains(col)) return columnSlot(col, y, p.type === "block" ? p.id : null);
      }
      return sectionGap(y);
    }

    function show(res, x, y) {
      ghost.style.transform = "translate(" + (x + 14) + "px," + (y + 12) + "px)";
      if (!res) { line.hidden = true; drag.target = null; return; }
      drag.target = res.target;
      line.hidden = false;
      line.classList.toggle("is-column", res.target.kind === "column");
      line.style.left = res.rect.left + "px";
      line.style.width = res.rect.width + "px";
      line.style.top = res.rect.top - 1 + "px";
    }

    function autoScroll() {
      if (!drag || !drag.active) return;
      var wr = wrap.getBoundingClientRect(), dy = 0;
      if (drag.y < wr.top + EDGE) dy = -SPEED * (1 - (drag.y - wr.top) / EDGE);
      else if (drag.y > wr.bottom - EDGE) dy = SPEED * (1 - (wr.bottom - drag.y) / EDGE);
      if (dy) { wrap.scrollTop += dy; show(hit(drag.x, drag.y), drag.x, drag.y); }
      scrollRaf = requestAnimationFrame(autoScroll);
    }

    function onMove(e) {
      if (!drag || e.pointerId !== drag.pointerId) return;
      drag.x = e.clientX; drag.y = e.clientY;
      if (!drag.active) {
        if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) < THRESHOLD) return;
        drag.active = true;
        ghost.textContent = drag.label; ghost.hidden = false;
        document.body.classList.add("is-dragging");
        if (drag.source) drag.source.classList.add("lk-is-dragging");
        scrollRaf = requestAnimationFrame(autoScroll);
      }
      e.preventDefault();
      show(hit(e.clientX, e.clientY), e.clientX, e.clientY);
    }

    function finish(commit) {
      if (!drag) return;
      var d = drag;
      drag = null;
      cancelAnimationFrame(scrollRaf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey, true);
      line.hidden = true; ghost.hidden = true;
      document.body.classList.remove("is-dragging");
      if (d.source) d.source.classList.remove("lk-is-dragging");
      if (d.active) {
        // Swallow the click that follows a real drag. The browser dispatches it right after
        // pointerup, before any timer runs, so drop the listener on the next tick either way.
        var swallow = function (ev) { ev.stopPropagation(); ev.preventDefault(); };
        window.addEventListener("click", swallow, true);
        setTimeout(function () { window.removeEventListener("click", swallow, true); }, 0);
        if (commit && d.target) opts.onDrop(d.payload, d.target);
      }
    }
    function onUp(e) { if (drag && e.pointerId === drag.pointerId) finish(true); }
    function onCancel(e) { if (drag && e.pointerId === drag.pointerId) finish(false); }
    function onKey(e) { if (e.key === "Escape" && drag) { e.preventDefault(); e.stopPropagation(); finish(false); } }

    return {
      /* Call from a pointerdown handler. Becomes a drag only after the pointer moves a few pixels,
         so a plain click still works as a click. */
      start: function (e, payload, label, source) {
        if (e.button !== 0 || drag) return;
        drag = { payload: payload, label: label, source: source || null, pointerId: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, active: false, target: null };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onCancel);
        window.addEventListener("keydown", onKey, true);
      },
      isDragging: function () { return !!(drag && drag.active); }
    };
  };
})();
