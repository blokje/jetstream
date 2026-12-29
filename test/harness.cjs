const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const { webcrypto } = require("node:crypto");

const dist = path.resolve(__dirname, "../dist");

// Read the actual browser script order, without starting the browser or timer.
const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const sources = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)]
  .map(match => match[1]);
const unitSources = sources.filter(file => file.startsWith("sim/") || file.startsWith("ui/"));

function createGame() {
  const context = vm.createContext({ assert, console, crypto: webcrypto });
  context.global = context;
  for (const file of unitSources) {
    vm.runInContext(fs.readFileSync(path.join(dist, file), "utf8"), context, { filename: file });
  }
  return context;
}

function scenario(name, run) {
  test(name, () => {
    const context = createGame();
    vm.runInContext("(" + run.toString() + ")()", context, { filename: name + ".scenario.js" });
  });
}

module.exports = { createGame, scenario, sources, dist };
