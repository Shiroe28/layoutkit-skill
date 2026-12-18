/* layoutkit studio: zoomable, pannable canvas around the preview frame.
   The frame renders at its real width (e.g. 1280px) and is scaled with a transform,
   so container queries see true desktop/tablet/mobile widths at any zoom. */
(function () {
  "use strict";
  var LK = (window.LK = window.LK || {});
  var MIN = 0.25, MAX = 2, STEPS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.25, 1.5, 2], PAD = 50;

  LK.createCanvas = function (opts) {
    var wrap = opts.wrap, sizer = opts.sizer, frame = opts.frame;
    var api = { zoom: 1, mode: "fit-width", width: 1280 };
    var spaceDown = false, pan = null;

    function clamp(z) { return Math.max(MIN, Math.min(MAX, z)); }

    function apply() {
      var z = api.zoom;
      frame.style.width = api.width + "px";
      frame.style.transform = "scale(" + z + ")";
      frame.style.setProperty("--inv-zoom", String(1 / z));
      sizer.style.width = Math.round(api.width * z) + "px";
      sizer.style.height = Math.round(frame.offsetHeight * z) + "px";
      if (opts.onChange) opts.onChange(api);
    }

    function fitWidthZoom() { return clamp(Math.min(1, (wrap.clientWidth - PAD) / api.width)); }
    function fitPageZoom() {
      var h = frame.offsetHeight || 1;
      return clamp(Math.min(fitWidthZoom(), (wrap.clientHeight - PAD) / h));
    }

    /* Zoom to z, keeping the content point under (clientX, clientY) fixed on screen. */
    api.set = function (z, clientX, clientY, mode) {
      z = clamp(z);
      var wr = wrap.getBoundingClientRect();
      if (clientX == null) { clientX = wr.left + wr.width / 2; clientY = wr.top + Math.min(wr.height / 2, 200); }
      var r = sizer.getBoundingClientRect();
      var cx = (clientX - r.left) / api.zoom, cy = (clientY - r.top) / api.zoom;
      api.zoom = z;
      api.mode = mode || "manual";
      apply();
      var r2 = sizer.getBoundingClientRect();
      wrap.scrollLeft += r2.left + cx * z - clientX;
      wrap.scrollTop += r2.top + cy * z - clientY;
    };
    api.zoomIn = function () {
      for (var i = 0; i < STEPS.length; i++) if (STEPS[i] > api.zoom + 0.001) return api.set(STEPS[i]);
    };
    api.zoomOut = function () {
      for (var i = STEPS.length - 1; i >= 0; i--) if (STEPS[i] < api.zoom - 0.001) return api.set(STEPS[i]);
    };
    api.fitWidth = function () { api.zoom = fitWidthZoom(); api.mode = "fit-width"; apply(); wrap.scrollLeft = 0; };
    api.fitPage = function () { api.zoom = fitPageZoom(); api.mode = "fit-page"; apply(); wrap.scrollTop = 0; wrap.scrollLeft = 0; };
    api.setWidth = function (w) {
      api.width = w;
      if (api.mode === "fit-width") api.fitWidth();
      else if (api.mode === "fit-page") api.fitPage();
      else apply();
    };
    api.refresh = function () {
      if (api.mode === "fit-width") api.zoom = fitWidthZoom();
      else if (api.mode === "fit-page") api.zoom = fitPageZoom();
      apply();
    };

    /* Re-measure when the page content or the canvas size changes. */
    if (window.ResizeObserver) {
      new ResizeObserver(function () { api.refresh(); }).observe(wrap);
      new ResizeObserver(function () {
        sizer.style.height = Math.round(frame.offsetHeight * api.zoom) + "px";
      }).observe(frame);
    }

    /* Ctrl/Cmd + wheel (and trackpad pinch, which arrives as ctrl+wheel) zooms at the pointer. */
    wrap.addEventListener("wheel", function (e) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      api.set(api.zoom * Math.exp(-e.deltaY * 0.0022), e.clientX, e.clientY);
    }, { passive: false });

    /* Pan: hold Space and drag, drag with the middle button, or drag the empty canvas. */
    function typing(el) { return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)); }
    window.addEventListener("keydown", function (e) {
      if (e.code === "Space" && !typing(document.activeElement) && !e.repeat) {
        spaceDown = true; wrap.classList.add("can-pan");
        if (wrap.contains(document.activeElement) || document.activeElement === document.body) e.preventDefault();
      }
    });
    window.addEventListener("keyup", function (e) {
      if (e.code === "Space") { spaceDown = false; wrap.classList.remove("can-pan"); }
    });
    wrap.addEventListener("pointerdown", function (e) {
      var onEmpty = e.target === wrap || e.target === sizer;
      if (!(spaceDown || e.button === 1 || (onEmpty && e.button === 0))) return;
      e.preventDefault();
      e.stopPropagation();
      pan = { x: e.clientX, y: e.clientY, l: wrap.scrollLeft, t: wrap.scrollTop, id: e.pointerId };
      wrap.setPointerCapture(e.pointerId);
      wrap.classList.add("is-panning");
    }, true);
    wrap.addEventListener("pointermove", function (e) {
      if (!pan || e.pointerId !== pan.id) return;
      wrap.scrollLeft = pan.l - (e.clientX - pan.x);
      wrap.scrollTop = pan.t - (e.clientY - pan.y);
    });
    function endPan(e) {
      if (!pan || e.pointerId !== pan.id) return;
      pan = null; wrap.classList.remove("is-panning");
    }
    wrap.addEventListener("pointerup", endPan);
    wrap.addEventListener("pointercancel", endPan);
    /* Swallow the click that ends a Space-pan so it doesn't select a section. */
    wrap.addEventListener("click", function (e) { if (spaceDown) { e.stopPropagation(); e.preventDefault(); } }, true);

    api.isPanning = function () { return !!pan || spaceDown; };
    apply();
    return api;
  };
})();
