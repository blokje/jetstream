// Quarterly contract, events, goals and weekly simulation loop.
function contract() {
  let r = s.routes[Math.floor(random() * s.routes.length)],
    base = calc(r);
  s.offer = {
    i: r.i,
    n: Math.ceil(base.pax * 13 * (0.98 + random() * 0.16)),
    done: 0,
    reward: Math.round(300 + base.pax * 0.3),
    state: 0,
  };
}
function note(msg) {
  s.log.unshift("W" + (s.week + 1) + " · " + msg);
  s.log.length = Math.min(60, s.log.length);
}
function event() {
  let [title, key, value, duration, action] =
    news[Math.floor(random() * news.length)];
  let zone =
    key == "demand"
      ? cities[s.routes[Math.floor(random() * s.routes.length)].i].zone
      : null;
  let cost = Math.round(
    s.index*((50 + random() * 55) * s.routes.length * duration) / 5,
  );
  s.pending = { title, key, value, duration, action, zone, cost };
}
function resolve(pay) {
  let e = s.pending,
    positive =
      e.value > 0 == ["quality", "time", "demand", "morale"].includes(e.key);
  if (pay) {
    s.cash -= e.cost;
    e.value *= positive ? 1.75 : 0.24;
  }
  note(e.title + " · " + (pay ? e.action : "Afgewacht"));
  s.events.push(e);
  s.pending = null;
}
function goal() {
  let step = s.target;
  return step < 5
    ? [
        ["Open een vierde route", s.routes.length, 4],
        ["Vervoer 100.000 reizigers", s.pax, 100000],
        ["Bereik reputatie 80", s.rep, 80],
        ["Voltooi twee onderzoeken", s.tech.length, 2],
        [
          "Vlieg naar drie regio’s",
          new Set(s.routes.map((r) => cities[r.i].zone)).size,
          3,
        ],
      ][step]
    : [
     ["Open een tweede hub",Object.keys(s.bases).length,2],
     ["Draai acht winstweken op rij",s.goodRun,8],
     ["Vlieg vanuit drie hubs",new Set(s.routes.map(r=>cities[r.i].hub)).size,3],
     ["Win vijf contracten",s.stars,5],
     ["Bereik 5% wereldwijd",s.marketPct,5],
     ["Blijf 13 weken winstgevend op #1",s.leadRun,13],
     ["Wereldleider",1,1]
    ][Math.min(6,step-5)];
}
function tick() {
  if (s.pending || s.dead) return;
  let f = report(),
    a = s.settings;
  if(f.staff.gap)return;
  s.cash += f.profit;
  s.pax += f.pax;
  s.currentProfit=f.profit;
  moveMarket(f);
  s.week++;
  s.launches=s.launches.filter(x=>s.week-x.w<4);
  if(s.week%52===0)indexCosts();
  settleFreight(f.cargo);
  completeStudies();
  boardTick(f);
  s.history.push([s.week, f.profit, f.pax, s.cash]);
  if (s.history.length > 52) s.history.shift();
  s.morale = clamp(
    0.85 * s.morale + 0.15 * (63 + 13*f.staff.experience + 4 * a[0] + 4 * a[3] - a[10] + mod("morale")),
    0,
    100,
  );
  s.rep = clamp(
    0.9 * s.rep +
      0.1 * (f.quality * 0.69 + f.time * 0.2 + s.morale * 0.1 + a[35] * 1.4),
    0,
    100,
  );
  s.routes.forEach((r, i) => {
    r.condition = Math.max(0, r.condition - f.rows[i].wear);
    r.age++;
    if (r.condition < 20 && r.condition + f.rows[i].wear >= 20)
      note(cities[r.i].id + " aan de grond");
    if (s.offer.i == r.i && s.offer.state == 1) s.offer.done += f.rows[i].pax;
  });
  s.events = s.events.filter((e) => --e.duration > 0);
  if (s.lab && !--s.lab.left) {
    s.tech.push(s.lab.i);
    note("Voltooid · " + projects[s.lab.i].split("|")[0]);
    s.lab = null;
  }
  if (s.week % 13 == 0) {
    let o = s.offer;
    if (o.state == 1) {
      let win = o.done >= o.n;
      s.cash += win ? o.reward : -o.reward / 2;
      s.stars += +win;
      note(win ? "Contract behaald" : "Contract gemist");
    }
    contract();
  }
  let [, v, n] = goal();
  if (v >= n && s.target < 11) {
    s.target++;
    s.cash += 500;
    note("Mijlpaal · € 500.000 bonus");
  }
  if (s.week >= 520 && !s.won) {
    s.won = true;
    note("Tien jaar in de lucht!");
  }
  if (s.cash < -2000) {
    s.dead = true;
    return;
  }
  if (s.week >= s.next) {
    event();
    s.next = s.week + 3 + Math.floor(random() * 6);
  }
}
