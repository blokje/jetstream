const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { sources, dist, createGame } = require("../test/harness.cjs");

for (const name of sources) {
  const file = path.join(dist, name);
  new vm.Script(fs.readFileSync(file, "utf8"), { filename: name });
}
const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
for (const [, href] of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) {
  assert(fs.existsSync(path.join(dist, href)), "Missing stylesheet: " + href);
}
assert.equal(sources.at(-1), "app.js");
const context = createGame();
vm.runInContext("start(42); assert(Number.isFinite(report().profit));", context);
console.log("Browser scripts, stylesheets and deterministic startup validated.");
