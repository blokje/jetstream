// HUD, navigation, simulation speed and panel lifecycle.
let cargoTab = 0,returnRoutes=false,routeScroll=0,returnFleet=false,fleetScroll=0;
let speed = 0,
  page = "",
  tab = 0,
  draft,
  zone = "EU",
  toastTimer,
  lastTime = Date.now(),
  collapsed = false;
function toast(m) {
  $("toast").innerText = m;
  $("toast").style.display = "block";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").style.display = "none"), 3300);
}
function save() {
  try {
    localStorage.setItem("jetstream-v1", JSON.stringify(s));
  } catch {
    toast("Geen lokale opslag. Exporteer je spel via Spel.");
  }
}
function run(n) {
  if (s.dead || s.pending) return openPage(s.dead ? "settings" : "globe");
  if(n&&staffing().gap){speed=0;return openPage("team")}
  speed = n;
  hud();
}
function hud() {
  let f = report(),
    date = new Date(
      Date.UTC(2027, 0, 4) +
        86400000 * (7 * s.week + Math.floor(s.progress * 7)),
    );
  $("top").innerHTML =
    `<div class="brand">${icon("logo")}JETSTREAM</div><span class="divide optional"></span>${stat("cash", "Kaspositie", money(s.cash))}${stat("money", "Per week", (f.profit > 0 ? "+" : "") + money(f.profit), color(f.profit))}${stat("star", "Reputatie", num(s.rep) + " / 100", "optional")}<span class="grow"></span><span class="break"></span><div class="date"><small>Jaar ${1 + Math.floor(s.week / 52)} · Week ${1 + (s.week % 52)}</small><b>${date.toLocaleDateString("nl-NL", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" })}</b></div><div class="controls">${[0, 1, 3, 12].map((n, i) => btn(i > 1 ? n + "×" : icon(i ? "play" : "pause"), "run(" + n + ")", speed == n ? "active" : "", false, i ? n + "× snelheid" : "Pauze")).join("")}</div>`;
  $("nav").innerHTML = menu
    .map(([k, l]) =>
      btn(
        icon(k) + l,
        "openPage('" + k + "')",
        page == k || (!page && k == "hub") ? "selected" : "",
      ),
    )
    .join("");
  let j = Math.floor(s.progress * 28) + s.week * 28,
    flights = "";
  for (let k = 0; k < Math.min(5, s.routes.length); k++) {
    let r = s.routes[(j + k) % s.routes.length],
      c = cities[r.i],
      t = (390 + (j % 4) * 165 + k * 55) % 1440,
      late = (j * 31 + r.i * 17) % 100 > calc(r).time,
      stop = r.condition < 20;
    flights += btn(
      `<span>${String(Math.floor(t / 60)).padStart(2, 0)}:${String(t % 60).padStart(2, 0)}</span><b>${c.name}</b><span class="muted">${c.hub}</span><span class="${stop || late ? "neg" : k ? "" : "good"}">${stop ? "Uitval" : late ? "Vertraagd" : k ? "Op tijd" : "Boarding"}</span>`,
      "edit(" + r.i + ")",
      "flight",
    );
  }
  $("board").innerHTML =
    `<div class="row" style="cursor:pointer" onclick="openPage('routes')"><span class="good" style="transform:rotate(45deg)">${icon("jet")}</span><h3 class="grow">Vertrekbord</h3><span class="live good" style="font:11px monospace"><i class="dot"></i> NETWERK</span></div><div class="flight label"><span>Tijd</span><span>Bestemming</span><span>Van</span><span>Status</span></div>${flights}${btn(icon("plus") + "Nieuwe route", "openPage('new')", "wide primary")}`;
  let [mission, v, n] = goal(),
    alert = s.pending || s.dead || f.staff.gap,
    low = s.routes.filter((r) => r.condition < 35).length;
  const latest=s.econ.moves.find(m=>m.w===s.week&&s.routes.some(r=>r.i===m.i));
  $("bottom").innerHTML =
    btn(`<div class="grow"><small class="good">${phases[s.econ.phase]} · Vraag ${num(s.econ.index)}</small>${latest?airlines[latest.id]+" · "+cities[latest.i].id+" · "+latest.msg:"Bekijk economie en concurrenten"}</div>${icon("money")}`,"ownOnly=true;openPage('analysis',"+(latest?3:0)+")","glass market-link") +
    btn(
      `<span class="code">${Object.keys(s.bases).length}</span><div class="grow"><b>Hubs en capaciteit</b><div class="muted" style="margin-top:4px">${s.routes.length} routes · ${num(f.pax)} pax/week</div></div>${icon("sun")}`,
      "openPage('hub')",
      "glass",
    ) +
    btn(
      `<div class="grow"><small class="${alert || low ? "neg" : "good"}">${alert ? "Actie nodig" : low ? "Onderhoud nodig" : "Volgende mijlpaal"}</small>${s.dead ? "Faillissement" : s.pending ? s.pending.title : f.staff.gap ? f.staff.gap+" open vacatures" : low ? low + " toestellen onder 35%" : mission}${!alert && !low ? bar(v / n) : ""}</div>${icon("arrow")}`,
      "openPage('" +
        (s.dead ? "settings" : s.pending ? "globe" : f.staff.gap ? "team" : low ? "jet" : "cup") +
        "')",
      "glass",
    );
  $("tools").innerHTML =
    btn(
      "2000",
      "cam('retro');hud()",
      document.body.classList.contains("retro") ? "selected" : "",
      false,
      "Pixelmodus 2000",
    ) +
    '<i class="divide"></i>' +
    [
      ["rotate", "'rotate'", "Draaien"],
      ["focus", "'home'", "Centreren"],
      ["minus", ".83", "Uitzoomen"],
      ["plus", "1.2", "Inzoomen"],
    ]
      .map(([k, a, t]) => btn(icon(k), "cam(" + a + ")", "", false, t))
      .join("");
}
function closePanel() {
 if(page==="edit"&&returnFleet){openPage("jet");$("panel").scrollTop=fleetScroll;return}
 if(page==="edit"&&returnRoutes){openPage("routes");$("panel").scrollTop=routeScroll;return}
 if(staffing().gap){speed=0;toast("Personeelstekort. Vul de bezetting aan bij Team.");}
  page = "";
  $("shade").hidden = true;
  lastTime = Date.now();
  hud();
  save();
}
function openPage(k,section) {
  pendingHub=null;
  pendingDeal=null;
  if(k==="edit"){returnRoutes=page==="routes";returnFleet=page==="jet";}
  pendingRevision=null;
  if (k == "freight") cargoTab = 0;
  if(k==="analysis")marketTab=section??0;
  if (k == "team") tab = 0;
  if (k == "policy") tab = 1;
  page = k;
  $("shade").hidden = false;
  render();
  $("panel").scrollTop = 0;
}
function render() {
  $("panel").classList.toggle("networkPanel",["routes","new","jet","team"].includes(page));
  let y = $("panel").scrollTop,
    f = report();
  let title =
    {
      hub: "Hubs en capaciteit",
      new: "Nieuwe route",
      edit: "Vluchtplanning",
      freight: "Vrachtbeurs",
      analysis: "Marktanalyse",
      settings: "Spel & handleiding",
      globe: "Wereldnieuws",
      cup: "Campagne",
      jet: "Vloot & onderhoud",
    }[page] || menu.find((m) => m[0] == page)?.[1];
  let content = {
    freight,
    analysis,
    hub: hub,
    routes: routes,
    new: market,
    edit: planner,
    jet: fleet,
    team: teamPanel,
    policy,
    tech: research,
    money: finance,
    globe: world,
    cup: goals,
    settings: settings,
  }[page](f);
  $("panel").innerHTML =
    `<div class="row between title"><div><small class="good">Jetstream / Simulatie gepauzeerd</small><h2>${title}</h2></div>${btn(icon("close"), "closePanel()", "soft", false, "Sluiten")}</div>` +
    content;
  $("panel").scrollTop = y;
  save();
  hud();
}
