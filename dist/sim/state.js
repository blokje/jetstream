// Save state, seeded RNG, initial campaign and game creation.
let s;

function random() {
  s.seed = (Math.imul(1664525, s.seed) + 1013904223) >>> 0;
  return s.seed / 4294967296;
}
const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
function start(seed = crypto.getRandomValues(new Uint32Array(1))[0]) {
  s = {
    seed,
    world: seed,
    week: 0,
    progress: 0,
    cash: 12500,
    loan: 0,
    rep: 74,
    morale: 78,
    oil: 790,
    pax: 0,
    history: [],
    settings: Array(40).fill(2),
    routes: [],
    market: {},
    events: [],
    pending: null,
    tech: [],
    lab: null,
    log: [],
    target: 0,
    stars: 0,
    offer: null,
    next: 3,
    won: false,
  };
  for (let c of cities)
    s.market[c.id] = {
      size: 0.8 + 0.4 * random(),
      rival: 0.85 + 0.25 * random(),
      season: random() * 6.28,
      slots: 8 + Math.floor(random() * 14),
    };
  for (let i = 0; i < 3; i++) s.routes.push(route(i, 1));
  initEconomy();initTeam();initializeNetwork();
  contract();
  freightInit();
  intelligenceInit();
  boardGoal();
}


// Initialize fields absent from older saves without replacing player progress.
// Keep the original initialization order: migrated saves depend on it.
function initializeSave() {
  freightInit();
  intelligenceInit();
  boardGoal();
  initEconomy();
  initTeam();
  initializeNetwork();
}
