/* layoutkit studio: undo/redo over JSON snapshots of the design state. */
(function () {
  "use strict";
  var LK = (window.LK = window.LK || {});
  var LIMIT = 100, COALESCE_MS = 800;

  LK.createHistory = function (initial) {
    var stack = [JSON.stringify(initial)], idx = 0, lastKey = null, lastAt = 0;
    return {
      /* Record a new state. Calls with the same `key` within COALESCE_MS replace the
         previous entry, so typing a heading is one undo step, not one per keystroke. */
      record: function (state, key) {
        var snap = JSON.stringify(state), now = Date.now();
        if (snap === stack[idx]) return;
        stack.length = idx + 1;
        if (key && key === lastKey && now - lastAt < COALESCE_MS && idx > 0) stack[idx] = snap;
        else { stack.push(snap); idx++; }
        if (stack.length > LIMIT) { stack.shift(); idx--; }
        lastKey = key || null; lastAt = now;
      },
      undo: function () { if (idx === 0) return null; idx--; lastKey = null; return JSON.parse(stack[idx]); },
      redo: function () { if (idx >= stack.length - 1) return null; idx++; lastKey = null; return JSON.parse(stack[idx]); },
      canUndo: function () { return idx > 0; },
      canRedo: function () { return idx < stack.length - 1; },
      reset: function (state) { stack = [JSON.stringify(state)]; idx = 0; lastKey = null; }
    };
  };
})();
