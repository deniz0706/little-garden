// Design actions only own plots, placed objects and decor stock. A change to
// any of these (including rain or a purchase) expires the single undo slot.
const GardenDesign = (() => {
  const key = (x, y) => x + "," + y;
  function capture({plots, decorations, decorInventory}) {
    return JSON.stringify({plots, decorations, decorInventory});
  }
  function createEditor(state, {isBed, feedback, refresh, canRestore}) {
    let source = null, undo = null;
    function reset() {
      source = null;
      state.pendingDecorationMove = null;
      state.decorationPreview = null;
    }
    function sync() {
      if (undo && undo.after !== capture(state)) undo = null;
      refresh(Boolean(undo), source);
    }
    function edit(action) {
      const before = capture(state);
      action();
      const after = capture(state);
      if (after !== before) undo = {before, after};
      sync();
    }
    function revert() {
      sync();
      if (!undo) return;
      const previous = JSON.parse(undo.before);
      const restored = previous.decorations.find(d =>
        !state.decorations.some(item => d.x === item.x && d.y === item.y));
      if (restored && !canRestore(restored)) {
        feedback("Kedin bu köşeden ayrılınca tekrar dene.");
        return;
      }
      Object.assign(state, previous);
      undo = null;
      reset();
      sync();
      feedback("Son düzenleme geri alındı.", true);
      return true;
    }
    function moveBed(x, y) {
      const position = key(x, y);
      if (!source) {
        if (!state.plots[position]) return false;
        source = {x, y};
        sync();
        feedback("Bir yatak seç. Doluysa iki bitki yer değiştirir.");
        return true;
      }
      const from = key(source.x, source.y);
      if (from === position) {
        reset();
        sync();
        feedback("Taşıma iptal edildi.");
      } else if (!valid(x, y)) {
        feedback("Açık bir ekim yatağı seç.");
      } else {
        const old = state.plots[position];
        state.plots[position] = state.plots[from];
        if (old) state.plots[from] = old;
        else delete state.plots[from];
        reset();
        feedback(old ? "Yataklar yer değiştirdi." : "Yatak taşındı.", true);
      }
      return true;
    }
    function valid(x, y) {
      return isBed(x, y) && !state.decorations.some(d => d.x === x && d.y === y)
        && (source.x !== x || source.y !== y)
        && (!state.plots[key(x, y)] || isBed(source.x, source.y));
    }
    function preview(x, y) {
      if (!source) return null;
      return {x, y, icon: state.plots[key(source.x, source.y)]?.planted ? "🌱" : "◇", valid: valid(x, y)};
    }
    return {edit, revert, moveBed, preview, sync, reset,
      clear() { undo = null; reset(); sync(); },
      get source() { return source; }
    };
  }
  return {createEditor};
})();
