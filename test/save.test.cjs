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

scenario("new world requires confirmation and saves the reset exactly once", () => {
  start(42);
  s.week = 32;
  s.cash = 98765;
  s.routes.push(route(3, 1));
  page = "settings";
  speed = 12;
  const original = JSON.stringify(s);
  const transfer = { hidden: true, innerHTML: "", scrollIntoView() {} };
  const shade = { hidden: false };
  global.document = {
    getElementById(id) {
      if (id === "transfer") return transfer;
      if (id === "shade") return shade;
      if (id === "restartConfirmation" && transfer.innerHTML.includes('id="restartConfirmation"')) return {};
      return null;
    }
  };
  let saved, saves = 0, message;
  global.localStorage = { setItem(key, value) {
    assert.equal(key, "jetstream-v1");
    saved = value;
    saves++;
  }};
  global.crypto = { getRandomValues(array) { array[0] = 123; return array; } };
  hud = () => {};
  toast = m => { message = m; };
  executeRestart();
  assert.equal(JSON.stringify(s), original);
  restart();
  assert.equal(transfer.hidden, false);
  assert(transfer.innerHTML.includes("Nieuwe wereld starten?"));
  assert(transfer.innerHTML.includes("Eerst exporteren"));
  assert.equal(JSON.stringify(s), original);
  cancelRestart();
  assert.equal(transfer.hidden, true);
  executeRestart();
  assert.equal(JSON.stringify(s), original);
  assert.equal(saves, 0);
  restart();
  page = "routes";
  executeRestart();
  assert.equal(JSON.stringify(s), original);
  page = "settings";
  restart();
  executeRestart();
  assert.equal(s.world, 123);
  assert.equal(s.week, 0);
  assert.equal(s.cash, 12500);
  assert.equal(s.routes.length, 3);
  assert.equal(speed, 0);
  assert.equal(page, "");
  assert.equal(shade.hidden, true);
  assert.equal(saved, JSON.stringify(s));
  assert.equal(saves, 1);
  assert.equal(message, "Nieuwe wereld gestart.");
  executeRestart();
  assert.equal(saves, 1);
});
