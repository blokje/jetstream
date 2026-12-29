// Market studies, economy, standings and acquisitions.
const regions = ["EU", "ME", "AF", "AS", "NA", "SA", "OC"];
function studyPanel() {
  let study = s.studies[zone],
    pending = s.surveys.find((t) => t.z == zone),
    age = study ? s.week - study.week : 0;
  return `<p>Onderzoek reisintenties vanaf alle zes hubs. De steekproef benadert de markt bij een gangbare ticketprijs. Je moet die reizigers nog delen met concurrenten. Investeer in prijsanalyse voor een grotere steekproef.</p>
 <div class="tabs">${regions.map((z, i) => btn(["Europa", "Midden-Oosten", "Afrika", "Azië", "N-Amerika", "Z-Amerika", "Oceanië"][i], "zone='" + z + "';render()", z == zone ? "primary" : "soft")).join("")}</div>
 ${btn(pending ? "Uitslag over " + (pending.due - s.week) + (pending.due - s.week == 1 ? " week" : " weken") : (study ? "Opnieuw onderzoeken" : "Onderzoek starten") + " · " + money(studyPrice(zone)) + " · 2 weken", "survey(zone);render()", "primary", !!pending || s.cash < studyPrice(zone))}
 ${
   study
     ? `<div class="card"><small class="${age > 12 ? "neg" : "good"}">Rapport · ${age} weken oud ${age > 12 ? "· verouderd" : ""}</small><p>De trend vergelijkt de komende 13 weken met het meetmoment. De concurrentiedruk is een schatting op basis van concurrerende tarieven en vluchten. Vergelijk het aantal geïnteresseerden met de capaciteit van je eigen vluchtplan.</p></div><div class="grid">${Object.entries(
         study.data,
       )
         .map(([id, d]) => {
           let i = cities.findIndex((c) => c.id == id),
             c = cities[i],
             ok = planes.some((p, t) => access(i, t));
           return `<div class="card">${row("<b>" + c.name + "</b>", pair(c))}<p>Circa ${num(d.interest)} reizigers per week · steekproef ${d.sample}</p>${row("Trend volgende kwartaal", (d.trend > 0 ? "+" : "") + d.trend + "%")}${row("Seizoenspiek", "K" + d.peak)}${row("Zakelijke interesse", d.business + "%")}${row("Grootste concurrent", d.leader)}${row("Rivalen samen", "± " + d.flights + " retour/w")}${row("Prijsdruk", d.pressure < 0.93 ? "Beperkt" : d.pressure < 1.12 ? "Gemiddeld" : "Hoog")}${btn(ok ? "Bekijk vluchtplan" : "Naar research", ok ? "edit(" + i + ")" : "openPage('tech')", "wide soft")}</div>`;
         })
         .join("")}</div>`
     : '<div class="card">Nog geen onderzoeksgegevens voor deze regio. Kosten worden direct afgeschreven.</div>'
 }`;
}
function forecast(r, f) {
  let c = cities[r.i],
    study = s.studies[c.zone],
    d = study?.data[c.id],
    age = study ? s.week - study.week : 0;
  let estimate = d ? d.interest*2.95/(1+2*d.pressure) : 1600;
  let capacity = planes[r.type][1] * 2 * r.freq * (1 - s.settings[27] * 0.022);
  let mid =
    estimate * (r.established?1:.55) *
    Math.pow(100 / r.price, 2.4) *
    (0.8 + r.freq * 0.033) *
    (r.night ? 0.87 : 1);
  let spread = d ? Math.min(0.85, 0.33 + age * 0.018) : 0.8;
  function scenario(x) {
    let pax = Math.round(Math.min(capacity, mid * x) * 0.95);
    let margin = (f.revenue - f.service) / Math.max(1, f.pax);
    return [
      num((100 * pax) / capacity) + "%",
      money(margin * pax - (f.revenue - f.service - f.profit)),
    ];
  }
  let low = scenario(1 - spread),
    high = scenario(1 + spread);
  return (
    row("Bezettingsscenario", low[0] + " tot " + high[0]) +
    row("Weekbijdrage", low[1] + " tot " + high[1]) +
    "<p>" +
    (d
      ? "Gebaseerd op onderzoek van " + age + " weken geleden."
      : "Grove scenario’s zonder lokaal onderzoek.") +
    " Geen garantie. De echte bezetting blijkt na opening.</p>" +
    btn("Marktanalyse", "zone='" + c.zone + "';openPage('analysis',2)", "soft")
  );
}
let marketTab=0,focusAir=PLAYER,ownOnly=true,pendingDeal=null,reviewedDeal=null;
function rivalFares(c){
 return s.market[c.id].lines.map(l=>airlines[l.id]+" € "+num(baseFare(c)*l.price/100)+" ("+l.freq+"×)").join(" · ")
}
function chart(values){
 if(values.length<2)return '<p>Grafiek vanaf volgende week</p>';
 let min=Math.min(...values),max=Math.max(...values);
 return `<svg class="trend" viewBox="0 0 300 48" preserveAspectRatio="none"><polyline points="${values.map((v,i)=>[i*300/(values.length-1),44-40*(v-min)/Math.max(.01,max-min)].join(",")).join(" ")}"/></svg>`
}
function analysis(){
 if(marketTab!==1||pendingDeal?.id!==focusAir)pendingDeal=null;
 return '<div class="tabs">'+["Economie","Concurrenten","Onderzoek","Marktnieuws","Fusies"].map((n,i)=>btn(n,"marketTab="+i+";render()",marketTab===i?"primary":"soft")).join("")+'</div>'+[economyPanel,competitionPanel,studyPanel,movesPanel,acquisitions][marketTab]();
}
function economyPanel(){
 let e=s.econ,ours=standings().find(a=>a.id===PLAYER);
 let metrics=[["Wereldwijde reisvraag",e.index,""],["Lonen en kosten",e.cost,""],["Kerosine vóór dekking",s.index*s.oil*(1+mod("fuel"))," €/t"],["Jouw marktaandeel",ours.share,"%"]];
 return `<div class="row between"><h3>${phases[e.phase]}</h3><span class="tag">Weekrente ${(100*e.rate).toFixed(2)}%</span></div>
 <p>Index 100 is normaal. Wereldvraag en regionale vraag werken samen. De kostenindex stijgt bij iedere jaarwisseling. Komende verhoging over ${52-s.week%52} weken · ${s.inflation.toFixed(1).replace(".",",")}%. Ook referentietarieven stijgen mee. De olieprijs en weekrente kunnen tussentijds bewegen.</p>
 <div class="grid">${metrics.map(([title,v,u],i)=>{
 let series=e.history.map(h=>h[i]).concat(v),delta=v-series[0];
 return `<div class="card"><small>${title}</small>${row('<b>'+v.toFixed(1)+u+'</b>',(delta>0?'+':'')+delta.toFixed(1)+(i===3?' pp':''))}${chart(series)}</div>`}).join("")}</div>
 <p>Verandering sinds het begin van de grafiek · ${e.history.length} weken gemeten, maximaal 26.</p>
 <h3 style="margin-top:20px">Regionale reisvraag</h3>${Object.entries(e.regions).map(([z,v])=>{
 let factor=Math.max(.2,1+mod("demand",{zone:z})),net=e.index*v*factor/100;
 return `<div class="row setting"><div class="grow">${["Europa","Midden-Oosten","Afrika","Azië","Noord-Amerika","Zuid-Amerika","Oceanië"][regions.indexOf(z)]}<p>Regio ${num(v)} · inclusief wereldvraag en gebeurtenissen ${num(net)}</p>${bar(net/165)}</div>${btn("Onderzoek","marketTab=2;zone='"+z+"';render()","soft")}</div>`}).join("")}`
}
function competitionPanel(){
 let live=scoreboard(),board=standings(live),a=board.find(x=>x.id===focusAir)||live.find(x=>x.id===focusAir),firm=s.firms[focusAir];
 let list=cities.map((c,i)=>{
 let l=focusAir===PLAYER?s.routes.find(r=>r.i===i):s.market[c.id].lines.find(r=>r.id===focusAir);
 if(!l)return "";
 return `<div class="row setting"><div class="grow"><b>${pair(c)} · ${c.name}</b><p>${l.freq}× retour · € ${num(baseFare(c)*l.price/100)} per ticket</p></div>${btn("Vluchtplan",planes.some((_,t)=>access(i,t))?"edit("+i+")":"openPage('tech')","soft")}</div>`}).join("");
 let bid=offerFor(focusAir),me=board.find(x=>x.id===PLAYER);
 return `<div class="card">${row("Jetstream · #"+me.rank,percent(me.share/100))}
 <p>${s.salesHistory.length?"Gemiddeld per week over de laatste "+s.salesHistory.length+" gespeelde weken (maximaal 13).":"Voorlopige prognose. Speel een week voor de eerste vervoerscijfers."} Alle zes hubs tellen mee. Het aantal lijnen is actueel.</p></div>
 <div class="tabs">${btn("Ranglijst","focusAir=PLAYER;render()","soft")}${btn("Fusies en faillissementen","marketTab=4;render()","soft")}</div>
 <div id="company" class="card"><small>${firm?tactics[a.id%7]:"Jouw vloot"} · ${firm?.status||"actief"}</small><h3>${a.name}</h3>
 <p>${num(a.flights)} retourvluchten · ${money(a.sales)} verwachte ticketomzet deze week</p>
 ${firm?row("Kaspositie",money(firm.cash))+row("Vorige week",money(firm.profit)):""}
 ${bid?dealPanel(focusAir,bid):""}
 <details><summary>Dienstregeling en recente wijzigingen · ${a.count} lijnen</summary>${moveList(a.id,3)}${list}</details></div>
 <div class="league muted"><span>#</span><span>Maatschappij</span><span>Lijnen</span><span>Reizigers</span><span>Deel</span></div>${board.map(x=>{
 let delta=(s.econ.ranking.find(b=>b.id===x.id)?.rank??x.rank)-x.rank;
 return btn(`<span>${x.rank}</span><span class="${x.id===PLAYER?'good':''}">${x.name} ${delta?(delta>0?'↑':'↓')+Math.abs(delta):''}</span><span>${x.count}</span><span>${num(x.pax)}</span><span>${x.share.toFixed(1)}%</span>`,'focusAir='+x.id+';render();document.getElementById(\'company\').scrollIntoView()','league '+(x.id===focusAir?'selected':''))}).join("")}`
}
function dealPanel(id,bid){
 const issue=acquisitionIssue(id,bid),confirming=pendingDeal?.id===id&&!issue;
 return `<details class="card" ${reviewedDeal===id||confirming?"open":""}>
 <summary>Overname onderzoeken · ${money(bid.cost)}</summary>
 <p>${bid.acquired.length} nieuwe lijnen · ${bid.duplicates} overlappend. Je neemt de vliegrechten en leases over. Je verzorgt zelf personeel en hubs. Het vorige marktaandeel wordt niet meegeteld. Na aankoop geldt 26 weken integratietijd.</p>
 ${issue?`<p class="amber">${issue}${issue==="Onvoldoende kasgeld."?" Nog "+money(bid.cost-s.cash)+" nodig.":""}</p>`:""}
 ${confirming?dealConfirmation(id,bid):btn("Overnemen","confirmDeal("+id+")","primary",!!issue)}
 </details>`;
}
function dealConfirmation(id,bid){
 const needed=roles.map(()=>0);
 for(const r of bid.acquired)required(r).forEach((n,i)=>needed[i]+=n);
 const current=staffing(),extraGap=current.teams.reduce((n,t,i)=>n+(s.team[i].external?0:Math.max(0,t.need+needed[i]-t.count)),0);
 return `<div class="card" role="group" aria-label="Overname bevestigen">
 <h3>Overname van ${airlines[id]} bevestigen</h3>
 ${row("Overnameprijs",money(bid.cost))}
 ${row("Kas na overname",money(s.cash-bid.cost))}
 ${row("Nieuwe routes en toestellen",num(bid.acquired.length))}
 ${row("Extra benodigde medewerkers",num(needed.reduce((a,b)=>a+b,0)))}
 ${extraGap?`<p class="amber">Na overname zijn er ${num(extraGap)} open vacatures. Vul deze in of schakel inhuur in om door te spelen.</p>`:""}
 <p>Deze aankoop verwijdert de concurrent uit de markt. Je eigen bestaande routes blijven behouden.</p>
 <div class="row wrap">${btn("Bevestig overname","executeDeal("+id+")","primary")}${btn("Annuleren","pendingDeal=null;render()","soft")}</div>
 </div>`;
}
function confirmDeal(id){
 const bid=offerFor(id),issue=acquisitionIssue(id,bid);
 if(issue){toast(issue);return;}
 if(page!=="analysis"||marketTab!==1||focusAir!==id)return;
 reviewedDeal=id;pendingDeal={id,cost:bid.cost};render();
}
function executeDeal(id){
 if(pendingDeal?.id!==id||page!=="analysis"||marketTab!==1||focusAir!==id)return;
 const expected=pendingDeal.cost,bid=offerFor(id),issue=acquisitionIssue(id,bid);
 pendingDeal=null;
 if(issue||bid.cost!==expected){
  render();toast(issue||"Overnameprijs gewijzigd. Controleer het nieuwe bod.");return;
 }
 if(!buyAirline(id)){render();toast("Overname niet mogelijk. Controleer de voorwaarden.");return;}
 reviewedDeal=null;focusAir=PLAYER;
 if(staffing().gap){
  Object.assign(teamView,{query:"",filter:"gap",sort:"gap",desc:true,selected:null});
  openPage("team");
 }else{
  Object.assign(routeView,{query:"",hub:"",filter:"",sort:"name",desc:false});
  openPage("routes");
 }
 toast(airlines[id]+" overgenomen. "+bid.acquired.length+" nieuwe routes toegevoegd.");
}
function acquisitions(){
 return '<h3>Fusies en faillissementen</h3><p>Elk kwartaal worden verlieslatende maatschappijen beoordeeld. Bij een faillissement komen slots vrij voor andere vervoerders.</p>'+(s.deals.map(d=>'<p class="setting">'+d+'</p>').join("")||'<p>Nog geen transacties.</p>');
}
function moveList(id,limit){
 return s.econ.moves.filter(m=>id===PLAYER?s.routes.some(r=>r.i===m.i):id===-1||m.id===id).slice(0,limit).map(m=>`<div class="row setting"><div class="grow"><b>W${m.w+1} · ${airlines[m.id]} · ${pair(cities[m.i])}</b><p>${m.msg}</p></div>${btn("Bekijk","focusAir="+m.id+";marketTab=1;render();$('panel').scrollTop=0","soft")}</div>`).join("")||'<p>Nog geen wijzigingen gemeld.</p>'
}
function movesPanel(){return btn(ownOnly?"Toon alle bestemmingen":"Toon alleen mijn lijnen","ownOnly=!ownOnly;render()","soft")+moveList(ownOnly?PLAYER:-1,45)}
