const { scenario } = require("./harness.cjs");

scenario("save compatibility and deterministic continuation", () => {
  start(42);
  s.cash = 30000;
  assert(buildHub("JFK"));
  recruit(0, 1);
  for (let week = 0; week < 14; week++) {
    if (s.pending) resolve(false);
    tick();
  }
  const saved = JSON.stringify(s);
  const routes = s.routes.map(r => [r.i, cities[r.i].id]);
  const before = report().profit;
  // Same routine as startup and import, with the original storage schema.
  s = JSON.parse(saved);
  initializeSave();
  assert.equal(JSON.stringify(s), saved);
  assert.deepEqual(s.routes.map(r => [r.i, cities[r.i].id]), routes);
  assert.equal(report().profit, before);
  if (s.pending) resolve(false);
  tick();
  const after = JSON.stringify(s);
  s = JSON.parse(saved);
  initializeSave();
  if (s.pending) resolve(false);
  tick();
  assert.equal(JSON.stringify(s), after);
});
