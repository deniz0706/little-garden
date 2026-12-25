import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const start = source.indexOf("  function drawDecoration(");
const end = source.indexOf("\n  function drawPlotGround(", start);
assert.notEqual(start, -1, "Placed decoration renderer must exist.");
assert.notEqual(end, -1, "Placed decoration renderer must be a complete function.");

const calls = [];
const stack = [];
const ctx = {
  globalAlpha: 0.24,
  globalCompositeOperation: "lighter",
  fillStyle: "rgba(80, 90, 70, .2)",
  save() {
    stack.push({
      globalAlpha: this.globalAlpha,
      globalCompositeOperation: this.globalCompositeOperation,
      fillStyle: this.fillStyle
    });
    calls.push("save");
  },
  restore() {
    const previous = stack.pop();
    Object.assign(this, previous);
    calls.push("restore");
  },
  fillText(text, x, y) {
    calls.push({ type: "text", text, alpha: this.globalAlpha, composite: this.globalCompositeOperation, fillStyle: this.fillStyle, x, y });
  }
};
const DECORATIONS = [{ icon: "🪴" }];
const worldToScreen = (x, y) => ({ x: x * 10, y: y * 10 });
const ellipse = () => {};
const drawDecoration = vm.runInNewContext(
  "(()=>{" + source.slice(start, end) + "; return drawDecoration;})()",
  { ctx, DECORATIONS, worldToScreen, ellipse, state: { camera: { zoom: 1 } } }
);

drawDecoration({ x: 2, y: 3, type: 0 });
const icon = calls.find(call => call?.type === "text");
assert.ok(icon, "Placed decoration icon must be drawn.");
assert.equal(icon.alpha, 1, "Placed decoration icon must be fully opaque even if the incoming Canvas state is translucent.");
assert.equal(icon.composite, "source-over", "Placed decoration must not inherit a nonstandard composite mode.");
assert.equal(icon.fillStyle, "#52644e", "Monochrome/fallback emoji glyphs must use an explicit opaque foreground.");
assert.deepEqual(calls.filter(call => typeof call === "string"), ["save", "restore"], "Decoration rendering must restore the incoming Canvas state.");
assert.equal(ctx.globalAlpha, 0.24, "Decoration rendering must not leak its alpha change to later world objects.");
assert.equal(ctx.globalCompositeOperation, "lighter", "Decoration rendering must not leak its composite mode.");
assert.equal(ctx.fillStyle, "rgba(80, 90, 70, .2)", "Decoration rendering must not leak its fill style.");

console.log("Placed decoration opacity and Canvas-state isolation tests passed.");
