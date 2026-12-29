// Competitor identities, market studies and campaign targets.
const airlines = [
  "Vela",
  "PolarJet",
  "Eurowind",
  "Orion Airways",
  "Vista",
  "Kite",
  "Air Alba","Meridian","Brisa","Strato","Skylark","Pacifica","Aurora","Karibu","Lumen","Borealis","Terra","Canyon","Monsoon","Alpine","Yonder","Cirrus","Osprey","Azulita","Ventura",
];
function intelligenceInit() {
  s.studies ??= {};
  s.surveys ??= [];
}
function studyPrice(z) {
  return s.index*(85 + 12 * cities.filter((c) => c.zone == z).length);
}
function survey(z) {
  let cost = studyPrice(z);
  if (s.surveys.some((t) => t.z == z) || s.cash < cost) return;
  s.cash -= cost;
  s.surveys.push({ z, due: s.week + 2 });
}
function completeStudies() {
  intelligenceInit();
  s.surveys = s.surveys.filter((t) => {
    if (t.due > s.week) return true;
    let data = {};
    for (let c of cities.filter((c) => c.zone == t.z)) {
      let m = s.market[c.id],
        size = 120 + 65 * s.settings[20],
        accuracy = 0.27 - s.settings[20] * 0.033;
      let noisy = () => 1 + (random() * 2 - 1) * accuracy;
      let potential = c.p * m.size * s.econ.index * s.econ.regions[c.zone]/10000,
        season = (s.week / 52) * 2 * Math.PI + m.season;
      data[c.id] = {
        sample: size,
        interest:
          Math.round(
            (potential * (1 + 0.17 * Math.sin(season)) * noisy()) / 100,
          ) * 100,
        trend: Math.round(
          17 * (Math.sin(season + 1.57) - Math.sin(season)) +
            (random() - 0.5) * 18,
        ),
        peak: 1 + Math.floor(((1.25 - m.season / (2 * Math.PI)) % 1) * 4),
        pressure: m.rival * noisy(),
        leader: airlines[[...m.lines].sort((a,b)=>b.freq-a.freq)[0].id],
        flights: Math.round(m.lines.reduce((v,l)=>v+l.freq,0) * noisy()),
        business: Math.round(c.fee * 3 + 10 * random() - 5),
      };
    }
    s.studies[t.z] = { data, week: s.week };
    note("Marktstudie " + t.z + " beschikbaar");
    return false;
  });
}
function boardGoal() {
  if (s.board) return;
  let year = Math.floor(s.week / 52);
  let goals = [
    ["Vervoer reizigers", 220000 + year * 62000, "pax"],
    ["Haal gemiddeld deze stiptheid (%)", 86 + Math.floor(year * 0.65), "time"],
    ["Lever vracht (ton)", 130 + year * 70, "cargo"],
    ["Behaal gemiddeld dit klantoordeel", 75 + year, "quality"],
    ["Realiseer deze bedrijfswinst (miljoen €)", 4 + year * 3, "profit"],
    [
      "Vlieg aan het eind van het jaar naar zoveel regio’s",
      Math.min(7, 2 + Math.floor(year / 2)),
      "zones",
    ],
    ["Behaal deze reputatie aan het jaareinde", 78 + year, "rep"],
  ];
  let [title, target, key] = goals[(s.world + year * 3) % goals.length];
  s.board = {
    title,
    target,
    key,
    n: 0,
    total: 0,
    value: 0,
    bonus: 1000 + year * 250,
  };
  s.medals ??= 0;
}
function boardTick(f) {
  let b = s.board;
  b.n++;
  b.total +=
    {
      pax: f.pax,
      time: f.time,
      quality: f.quality,
      cargo: f.cargo.tons,
      profit: f.profit / 1000,
    }[b.key] || 0;
  b.value =
    {
      time: b.total / b.n,
      quality: b.total / b.n,
      rep: s.rep,
      zones: new Set(s.routes.map((r) => cities[r.i].zone)).size,
    }[b.key] ?? b.total;
  if (s.week % 52) return;
  let win = b.value >= b.target;
  s.cash += win ? b.bonus : -b.bonus * 0.4;
  s.medals += +win;
  note(
    win
      ? "Jaardoel gehaald · bonus ontvangen"
      : "Jaardoel gemist · boete betaald",
  );
  s.board = null;
  boardGoal();
}
