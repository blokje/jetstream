// Cargo tender market, operating costs and settlement.
// Vrachtbeurs. Biedingen in euro per ton, contracten in ton per week.
const cargoKinds = [
  ["Pakketpost", 1, 0],
  ["Snijbloemen", 1.22, 43],
  ["Medicijnen", 1.6, 106],
  ["Machineonderdelen", 1.13, 18],
  ["Verse vis", 1.32, 58],
  ["Elektronica", 1.2, 30],
];
const shippers = [
  "Delta Parcel",
  "Flora Nova",
  "Medilog",
  "Rijnstaal",
  "North Sea Fresh",
  "Circuit Works",
];
const rivals = [
  "Cobalt Freight",
  "NordCargo",
  "Arrow Air",
  "Meridian Logistics",
  "Falcon Express",
];
function freightInit() {
  if (s.freight) return;
  s.freight = {
    lots: [],
    active: [],
    results: [],
    counter: 0,
    total: 0,
    profit: 0,
  };
  tender();
}
function freightSpace(r) {
  let spare = [1.05, 2.4, 3.2, 8.5, 11][r.type] * r.freq;
  return r.condition < 20
    ? 0
    : Math.floor(spare * (1 - (0.28 * cities[r.i].d) / planes[r.type][2]));
}
function freightUse(i, ignore = -1, include = false) {
  let list = s.freight.active;
  if (include)
    list = list.concat(s.freight.lots.filter((l) => l.bid && l.id != ignore));
  return list.reduce((n, l) => n + (l.i == i ? l.tons : 0), 0);
}
function freightCost(l) {
  let c = cities[l.i],
    a = s.settings;
  let fuel =
    (s.oil * (1 + mod("fuel")) * (1 - a[12] / 5) + (840 * a[12]) / 5) / 800;
  return Math.round(
    s.index*6 *
      (61 +
        c.fee * 3 +
        c.d * (0.035 + 0.06 * fuel) +
        cargoKinds[l.kind][2] +
        (l.express ? 58 : 0) -
        a[22] * 4 -
        a[8] * 2),
  );
}
function tender() {
  let b = s.freight;
  let routes = [...s.routes];
  for (let j = 0; j < Math.min(6, s.routes.length + 1); j++) {
    if (!routes.length) routes = [...s.routes];
    let r = routes.splice(Math.floor(random() * routes.length), 1)[0],
      c = cities[r.i];
    let kind = Math.floor(random() * cargoKinds.length),
      express = random() < 0.28;
    let l = {
      id: ++b.counter,
      i: r.i,
      kind,
      express,
      tons: 1 + Math.floor(random() * Math.max(1, freightSpace(r) * 0.89)),
      duration: 2 + Math.floor(random() * 6),
      close: s.week + 1 + Math.floor(random() * 3),
      bid: 0,
    };
    let market =
      s.index*6 *
      (108 +
        c.fee * 3 +
        c.d * 0.123 +
        cargoKinds[kind][2] +
        (express ? 75 : 0)) *
      (0.91 + 0.25 * random()) *
      s.market[c.id].size;
    l.other = Array.from({ length: 3 }, (_, k) => [
      rivals[(k + j + s.week) % rivals.length],
      Math.round(market * (0.75 + random() * 0.55)),
    ]).sort((a, b) => a[1] - b[1]);
    b.lots.push(l);
  }
}
function cargoReport() {
  let revenue = 0,
    cost = 0,
    tons = 0,
    rows = [];
  if (!s.freight) return { revenue, cost, tons, profit: 0, rows };
  let remaining = new Map(s.routes.map((r) => [r.i, freightSpace(r)]));
  for (let l of s.freight.active) {
    let avail = remaining.get(l.i) || 0,
      out = Math.max(0, l.tons - avail);
    remaining.set(l.i, Math.max(0, avail - l.tons));
    let price = freightCost(l),
      expense = (l.tons * price + out * (price * 0.85 + 90*s.index)) / 1000;
    let sales = (l.tons * l.bid) / 1000;
    revenue += sales;
    cost += expense;
    tons += l.tons;
    rows.push({ out, profit: sales - expense });
  }
  return { revenue, cost, tons, profit: revenue - cost, rows };
}
function settleFreight(f) {
  let b = s.freight;
  b.total += f.tons;
  b.profit += f.profit;
  b.active = b.active.filter((l, j) => {
    l.real += f.rows[j].profit;
    if (--l.left) return true;
    b.results.unshift({
      text: cities[l.i].id + " · Afgerond · " + l.duration * l.tons + " ton",
      profit: l.real,
    });
    note("Vracht " + cities[l.i].id + " afgerond");
    return false;
  });
  b.lots = b.lots.filter((l) => {
    if (l.close > s.week) return true;
    if (!l.bid) return false;
    let [name, low] = l.other[0],
      won = l.bid < low;
    if (won) b.active.push({ ...l, left: l.duration, real: 0 });
    let text =
      cities[l.i].id +
      " · " +
      (won ? "Gegund" : "Verloren") +
      " · jij € " +
      l.bid +
      "/t · " +
      name +
      " € " +
      low +
      "/t";
    b.results.unshift({ text, profit: null });
    note(text);
    return false;
  });
  b.results.length = Math.min(35, b.results.length);
  if (s.week % 3 === 0) tender();
}
