import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
assert.match(source, /if\(!Number\.isFinite\(c\.targetX\)\|\|!Number\.isFinite\(c\.targetY\)\|\|Math\.hypot\(c\.targetX-c\.x,c\.targetY-c\.y\)<\.12\)\{/,
  "Cat target coordinates must be checked for finiteness, not truthiness, so x=0 and y=0 remain valid targets.");
assert.doesNotMatch(source, /if\(!c\.targetX\|\|Math\.hypot\(c\.targetX-c\.x,c\.targetY-c\.y\)<\.12\)\{/,
  "A zero-coordinate target must never be treated as missing.");
console.log("Cat navigation accepts zero-coordinate targets.");
