import vm from "node:vm";
import {readFileSync} from "node:fs";
export const CatMotion=vm.runInNewContext(readFileSync("cat-motion.js","utf8")+"\nCatMotion");
export const CatBehavior=vm.runInNewContext(readFileSync("cat-behavior.js","utf8")+"\nCatBehavior");
