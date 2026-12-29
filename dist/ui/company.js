// Company policy, research, finance, world events and goals.
function policy(f) {
  let k = keys[tab];
  return (
    `<div class="tabs">${keys.map((l, i) => btn(l, "tab=" + i + ";render()", i == tab ? "primary" : "soft")).join("")}</div>
 <div class="card">${row("Resultaat per week", '<span class="' + color(f.profit) + '">' + money(f.profit) + "</span>")}<p>Moraal ${num(s.morale)}% · Klantoordeel ${num(f.quality)} · Stiptheid ${num(f.time)}% · ${budget().toFixed(1)} vlieguren</p></div><p>Elk niveau verhoogt de inzet en doorgaans de vaste kosten. De prognose verandert direct. Bij Team beheer je de bezetting en inhuur.</p>` +
    policies[k]
      .map((item, j) => {
        let [title, hint] = item.split("|"),
          i = tab * 4 + j;
        return `<div class="row setting"><div class="grow"><b>${title}</b><p>${i===12?"Tot 100% tegen "+money(.84*s.index)+" per ton":hint}</p></div><input type="range" min="0" max="5" aria-label="${title}" value="${s.settings[i]}" onchange="setPolicy(${i},+this.value)"><b>${i == 12 ? s.settings[i] * 20 + "%" : s.settings[i] + "/5"}</b></div>`;
      })
      .join("")
  );
}
function setPolicy(i, x) {
  let prev = s.settings[i];
  s.settings[i] = x;
  if (s.routes.some((r) => hours(r) > budget() || r.freq > slots(r.i))) {
    s.settings[i] = prev;
    toast("Verlaag eerst de vluchtfrequentie op je drukste lijnen.");
  }
  render();
}
function research() {
  return (
    '<p>Eén onderzoeksproject tegelijk. Je behoudt doorbraken permanent.</p><div class="grid">' +
    projects
      .map((item, i) => {
        let [title, hint] = item.split("|"),
          cost = Math.round(s.index*(800+i*420)),
          weeks = 10 + i * 5,
          locked = i == 4 && !s.tech.includes(1);
        return `<div class="card"><h3>${title}</h3><p>${hint}</p>${s.tech.includes(i) ? '<b class="good">Voltooid</b>' : s.lab?.i == i ? "Nog " + s.lab.left + " weken" + bar(1 - s.lab.left / weeks) : btn(locked ? "Eerst trans-Atlantisch certificaat" : money(cost) + " · " + weeks + " weken", "s.cash-=" + cost + ";s.lab={i:" + i + ",left:" + weeks + "};render()", "soft", locked || !!s.lab || s.cash < cost)}</div>`;
      })
      .join("") +
    "</div>"
  );
}
function finance(f) {
  return `<div class="card">${row("Omzet", money(f.revenue))}${row("Waarvan vracht", money(f.cargo.revenue))}${row("Directe kosten", money(f.revenue - f.profit - f.overhead))}${row("Waarvan brandstof", money(f.fuel))}${row("Waarvan lonen",money(f.staff.payroll))}${row("Waarvan inhuur",money(f.staff.outsourced))}${row("Beleid, rente en overhead", money(f.overhead))}${row("Waarvan netwerkkosten",money(s.index*networkCost(s.routes.length)))}<p>Vanaf de vijfde lijn stijgen de kosten voor de coördinatie van je netwerk. Digitale planning beperkt die stijging.</p><br>${row("Weekprognose", money(f.profit))}</div>
 <p>Schuld ${money(s.loan)} · ${(s.econ.rate*100).toFixed(2)}% rente per week · failliet onder −€ 2 mln bij de weekafsluiting.</p><div class="row wrap">${btn("€ 2 mln lenen", "s.loan+=2000;s.cash+=2000;render()", "soft", s.loan >= 10000)}${btn("€ 2 mln aflossen", "s.loan-=2000;s.cash-=2000;render()", "soft", !s.loan || s.cash < 2000)}</div>
 <div class="card"><small>Exploitatieresultaat · laatste 52 weken</small><div style="display:flex;align-items:end;height:90px;gap:3px">${s.history.map(([w, p]) => '<div title="Week ' + w + " · " + money(p) + '" style="width:2%;background:' + (p >= 0 ? "var(--accent)" : "salmon") + ";height:" + Math.max(1, (Math.abs(p) / Math.max(1, ...s.history.map((a) => Math.abs(a[1])))) * 100) + '%"></div>').join("") || "Nog geen weken verstreken"}</div></div>
 ${s.history
   .slice(-10)
   .reverse()
   .map(([w, p, n, b]) =>
     row(
       "Week " + w + " · " + num(n) + " pax",
       money(p) + " / kas " + money(b),
     ),
   )
   .join("")}`;
}
function effect(e) {
  return (
    {
      time: "Stiptheid",
      fuel: "Olieprijs",
      demand: "Vraag",
      tax: "CO₂-heffing",
      wear: "Slijtage",
      quality: "Klantoordeel",
      morale: "Moraal",
    }[e.key] +
    " " +
    (e.value > 0 ? "+" : "") +
    (["time", "quality", "morale"].includes(e.key)
      ? num(e.value) + " punten"
      : num(e.value * 100) + "%") +
    (e.zone ? " in " + e.zone : "") +
    " · " +
    e.duration +
    " weken"
  );
}
function world() {
  let e = s.pending;
  return (
    (e
      ? `<div class="card"><small class="good">Besluit vereist</small><h3>${e.title}</h3><p>${effect(e)}</p><p>Investeren versterkt gunstige effecten met 75% of beperkt de schade met 76%.</p>${btn(e.action + " · " + money(e.cost), "decision(true)", "wide primary", s.cash < e.cost)}${btn("Afwachten", "decision(false)", "wide soft")}</div>`
      : "") +
    "<h3>Actuele effecten</h3>" +
    (s.events
      .map(
        (e) =>
          '<div class="card"><b>' +
          e.title +
          "</b><p>" +
          effect(e) +
          "</p></div>",
      )
      .join("") || "<p>Geen actieve gebeurtenissen.</p>") +
    "<br><h3>Logboek</h3>" +
    s.log.map((m) => '<p class="setting">' + m + "</p>").join("")
  );
}
function decision(pay) {
  resolve(pay);
  closePanel();
}
function goals() {
  let o = s.offer,
    [title, v, n] = goal(),
    b = s.board;
  return `<div class="card"><small>Jaar ${Math.floor(s.week / 52) + 1} · Wereld ${s.world}</small><h3>${s.won ? "Tien jaar voltooid · vrij spel" : "Houd je maatschappij tien jaar in de lucht"}</h3>${bar(s.week / 520)}<p>${s.week} weken · ${num(s.pax)} reizigers · ${s.stars} contracten gewonnen</p></div>
 <div class="card"><small>Jaardoel · ${52 - (s.week % 52)} weken resterend · ${s.medals} behaald</small><h3>${b.title}</h3>${bar(b.value / b.target)}<p>${b.value.toLocaleString("nl-NL", { maximumFractionDigits: 2 })} / ${num(b.target)} · bonus ${money(b.bonus)} · boete ${money(b.bonus * 0.4)}</p></div>
 <div class="card"><small>Mijlpaal ${s.target + 1} · € 500.000 bonus</small><h3>${s.target >= 11 ? "Alle mijlpalen bereikt" : title}</h3>${bar(v / n)}<p>${num(v)} / ${num(n)}</p></div>
 <div class="card"><small>Kwartaalcontract · nog ${13 - (s.week % 13)} weken</small><h3>${cities[o.i].name} · ${num(o.n)} passagiers</h3><p>Bonus ${money(o.reward)} · boete bij missen ${money(o.reward / 2)}. Alleen reizigers na acceptatie tellen.</p>${o.state ? bar(o.done / o.n) + "<p>" + num(o.done) + " reizigers geboekt</p>" : btn("Contract accepteren", "s.offer.state=1;render()", "primary")}</div>`;
}
