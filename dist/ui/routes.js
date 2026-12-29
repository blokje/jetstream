// Route search, destination browser, editor and flight planning.
const routeView={query:"",hub:"",filter:"",sort:"name",desc:false};
const browse={query:"",hub:"",zone:"",free:false};
function routes(){
 return `<div class="routeTools">
 <div class="row wrap"><input type="search" aria-label="Routes zoeken" placeholder="Stad, code, toestel of concurrent" value="${attr(routeView.query)}" oninput="routeView.query=this.value;refreshTable()">
 ${btn(icon("plus")+"Nieuwe route","openPage('new')","primary")}${btn("Hubs","openPage('hub')","soft")}</div>
 <div class="row wrap">
 ${selectList("Alle hubs",Object.fromEntries(Object.keys(s.bases).map(k=>[k,k])),routeView.hub,"routeView.hub=this.value;refreshTable()")}
 ${selectList("Alle routes",{loss:"Verlieslatend",low:"Bezetting < 70%",full:"Bezetting ≥ 90%",service:"Onderhoud < 35%",fresh:"In opbouw"},routeView.filter,"routeView.filter=this.value;refreshTable()")}
 <select aria-label="Sortering" id="sortRoutes" onchange="routeView.sort=this.value;routeView.desc=!['name','aircraft'].includes(this.value);refreshTable()">${Object.entries(fields).map(([key,title])=>`<option value="${key}" ${routeView.sort===key?"selected":""}>${title}</option>`).join("")}</select>
 ${btn(routeView.desc?"↓":"↑","routeView.desc=!routeView.desc;refreshTable()","soft direction",false,"Volgorde omkeren")}
 ${btn("Wis filters","resetRoutes()","soft")}</div></div>
 <div id="routeResults">${routeTable()}</div>`
}
const fields={name:"Bestemming",aircraft:"Toestel",freq:"Retour/w",price:"Ticket",load:"Bezetting",pax:"Reizigers",profit:"Bijdrage/w"};
function resetRoutes(){
 Object.assign(routeView,{query:"",hub:"",filter:"",sort:"name",desc:false});render()
}
function refreshTable(){
 $("routeResults").innerHTML=routeTable();
 $("sortRoutes").value=routeView.sort;
 document.querySelector(".direction").textContent=routeView.desc?"↓":"↑";
 $("panel").scrollTop=0;
}
function sortRoutes(key){
 routeView.desc=key===routeView.sort?!routeView.desc:!["name","aircraft"].includes(key);
 routeView.sort=key;refreshTable()
}
function routeTable(){
 let v=routeView,staff=staffing();
 const rows=s.routes.map(r=>{
   let c=cities[r.i],f=calc(r,staff),aircraft=planes[r.type][0];
   return {...f,name:c.name,aircraft,freq:r.freq,r,c};
 }).filter(x=>{
   let {r,c}=x;
   return (!v.hub||v.hub===c.hub)&&matches(v.query,[pair(c),bases[c.hub],x.name,x.aircraft,rivalFares(c)].join(" "))&&(!v.filter||({loss:x.profit<0,low:x.load<.7,full:x.load>=.9,service:r.condition<35,fresh:!r.established&&r.age<10})[v.filter]);
 }).sort((a,b)=>(v.desc?-1:1)*(typeof a[v.sort]==="string"?a[v.sort].localeCompare(b[v.sort],"nl"):a[v.sort]-b[v.sort]));
 let profit=rows.reduce((n,x)=>n+x.profit,0);
 return `<div class="row between summaryLine"><b>${rows.length} van ${s.routes.length} lijnen</b><span>Vóór overhead · <b class="${color(profit)}">${money(profit)}/w</b></span></div>
 <div class="routeGrid routeHead">${Object.entries(fields).map(([k,t])=>btn(t+(v.sort===k?(v.desc?" ↓":" ↑"):""),"sortRoutes('"+k+"')",v.sort===k?"good":"")).join("")}<span></span></div>
 ${rows.map(({r,c,aircraft,load,price,pax,profit})=>`<details class="flightRow"><summary class="routeGrid">
 <span><b>${c.name}</b><small>${pair(c)}${r.condition<35?" · ⚠":""}</small></span>
 <span>${aircraft}</span><span>${r.freq}×</span><span>€ ${num(price)}</span>
 <span class="${load<.7?"amber":""}">${num(load*100)}%<i class="loadBar"><i style="width:${load*100}%"></i></i></span>
 <span>${num(pax)}</span><b class="${color(profit)}">${money(profit)}</b><span class="chev">⌄</span></summary>
 <div class="row wrap expanded"><div class="grow"><b>${aircraft} · ${r.freq}× retour · € ${num(price)} · ${num(c.d)} km · ${num(pax)} reizigers · ${num(r.condition)}% conditie</b>
 <p>${rivalFares(c)}</p></div>${btn("Vlucht aanpassen","edit("+r.i+")","primary")}</div></details>`).join("")||'<p class="card">Geen routes gevonden. Wis de filters of zoek op een andere code.</p>'}`
}
function market(){
 return `<div class="routeTools"><div class="row wrap">
 <input type="search" aria-label="Bestemming zoeken" value="${attr(browse.query)}" placeholder="Zoek stad of luchthavencode" oninput="browse.query=this.value;refreshMarket()">
 ${selectList("Alle hubs",bases,browse.hub,"browse.hub=this.value;refreshMarket()")}
 ${selectList("Alle regio’s",{EU:"Europa",ME:"Midden-Oosten",AS:"Azië",NA:"N-Amerika",SA:"Z-Amerika",AF:"Afrika",OC:"Oceanië"},browse.zone,"browse.zone=this.value;refreshMarket()")}
 </div><div class="row wrap"><label><input type="checkbox" ${browse.free?"checked":""} onchange="browse.free=this.checked;refreshMarket()"> Alleen nieuwe lijnen vanaf eigen hubs</label>${btn("Hubs beheren","openPage('hub')","soft")}${btn("Onderzoek","openPage('analysis',2)","soft")}</div></div>
 <div id="destinations">${marketList()}</div>`
}
function refreshMarket(){$("destinations").innerHTML=marketList();$("panel").scrollTop=0}
function marketList(){
 let count=0;
 let html=cities.map((c,i)=>({c,i})).sort((a,b)=>a.c.name.localeCompare(b.c.name,"nl")).map(({c,i})=>{
 if((browse.hub&&c.hub!==browse.hub)||(browse.zone&&c.zone!==browse.zone)||!matches(browse.query,pair(c)+" "+c.name+" "+bases[c.hub]))return "";
 let own=s.bases[c.hub],exists=s.routes.some(r=>r.i===i),ready=planes.some((p,t)=>access(i,t));
 if(browse.free&&(exists||!own))return "";
 count++;
 return `<div class="row setting"><div class="grow"><b>${pair(c)} · ${c.name}</b><p>${num(c.d)} km · ${slots(i)} slots · ${s.market[c.id].lines.length} rivalen</p></div>${btn(!own?"Hub openen":exists?"Beheren":ready?"Plannen":"Research",!own?"openPage('hub')":ready?"edit("+i+")":"openPage('tech')","soft")}</div>`
 }).join("");
 return '<p>'+count+' van '+cities.length+' verbindingen</p>'+html;
}
function edit(i) {
  if(page==="routes")routeScroll=$("panel").scrollTop;
  if(page==="jet")fleetScroll=$("panel").scrollTop;
  draft = {
    ...(s.routes.find((r) => r.i == i) ||
      route(
        i,
        planes.findIndex((p, t) => access(i, t)),
      )),
  };
  openPage("edit");
}
function maxFlights(r) {
 return Math.min(slots(r.i), Math.floor(budget()/hours({...r,freq:1})));
}
function flightControl(key, label, min, max) {
 return `<div class="flight-control">
 <div class="row between"><label for="${key}">${label}</label><b class="good" id="${key}Value">${flightValue(key)}</b></div>
 <div class="adjust">
 ${btn(icon("minus"),"moveFlight('"+key+"',-1)","soft",draft[key]<=min,label+" verlagen")}
 <input id="${key}" type="range" min="${min}" max="${max}" step="1" value="${draft[key]}" oninput="updateFlight(this)">
 ${btn(icon("plus"),"moveFlight('"+key+"',1)","soft",draft[key]>=max,label+" verhogen")}
 </div></div>`;
}
function flightValue(key) {
 return key==="price"? draft.price+"% · € "+num(calc(draft).price) : draft.freq+" / "+maxFlights(draft);
}
function moveFlight(key,step) {
 const slider=$(key);slider.stepUp(step);updateFlight(slider);
}
function updateFlight(slider){
 const key=slider.id;
 draft[key]=slider.valueAsNumber;
 slider.previousElementSibling.disabled=draft[key]<=+slider.min;
 slider.nextElementSibling.disabled=draft[key]>=+slider.max;
 $(key+"Value").textContent=flightValue(key);
 $("hoursUsed").textContent=hours(draft).toFixed(1);
 $("projection").innerHTML=flightProjection();
}
function planner() {
 let r=draft,c=cities[r.i];
 r.freq=Math.min(r.freq,maxFlights(r));
 return `<h3>${pair(c)} · ${c.name}</h3>
 <p>${s.bases[c.hub]?c.hub+" · "+(s.bases[c.hub].cap-hubUse(c.hub))+" vrije hubslots":bases[c.hub]+" · hub nog gesloten"}</p>
 <p>${num(c.d)} km · ${slots(r.i)} slots · <span id="hoursUsed">${hours(r).toFixed(1)}</span> van ${budget().toFixed(1)} uur</p>
 <p>${rivalFares(c)}</p>
 <div class="card"><small>Toestel in lease</small><select style="width:100%" onchange="draft.type=+this.value;render()">${planes.map(([n, seats, d, , rent], t) => `<option value="${t}" ${r.type == t ? "selected" : ""} ${access(r.i, t) ? "" : "disabled"}>${n} · ${seats} stoelen · ${d} km · ${money(rent*s.index)}/w</option>`).join("")}</select>
 ${flightControl("freq","Retourvluchten per week",1,maxFlights(r))}
 ${flightControl("price","Ticketprijs",55,185)}
 <label class="row setting"><input type="checkbox" ${r.night ? "checked" : ""} onchange="draft.night=this.checked;render()">Nachtvluchten · lagere tarieven, minder vraag</label></div>
 <div id="projection">${flightProjection()}</div>`;
}
function flightProjection() {
 let r=draft,old=s.routes.find(x=>x.i===r.i),
 cost=old&&old.type===r.type?0:opening(r.i,r.type),f=calc(r);
 return ` <div class="card">${row("Ticketprijs", "€ " + num(f.price))}${!old ? forecast(r, f) : `${row("Bezetting", num(f.load * 100) + "% · " + num(f.pax) + " pax")}${bar(f.load)}<br>${row("Omzet", money(f.revenue))}${row("Brandstof", money(f.fuel))}${row("Personeel", money(f.crew))}${row("Heffingen en luchthaven", money(f.fees))}${row("Service", money(f.service))}${row("Lease en onderhoud", money(f.lease))}<hr style="border:1px solid #ffffff15">${row("Bijdrage per week vóór overhead", '<span class="' + color(f.profit) + '">' + money(f.profit) + "</span>")}`}</div>
 ${old?"":row("Extra netwerkkosten per week",money(s.index*(networkCost(s.routes.length+1)-networkCost(s.routes.length))))}
 ${staffingPreview(r)}
 ${!old?'<p>De eerste tien weken bouw je naamsbekendheid op. Opstartkosten nemen af van € 25.000 per week (vóór inflatie) tot nul.</p>':''}
 ${launchIssue(r)?'<p class="amber">'+launchIssue(r)+'</p>'+btn("Hubs bekijken","openPage('hub')","wide soft"):''}
 ${btn((old ? "Bevestigen" : "Route openen") + " · " + money(cost), "commit(" + cost + ")", "wide primary", (cost > s.cash && cost > 0)||!!launchIssue(r))}
 ${old ? btn("Lijn opheffen · " + money(100*s.index), "removeRoute(" + r.i + ")", "wide soft", s.routes.length == 1) : btn("Terug naar bestemmingen", "openPage('new')", "wide soft")}`;
}
function commit(cost) {
  if(launchIssue(draft))return toast(launchIssue(draft));
  let old = s.routes.find((r) => r.i == draft.i);
  if(!old)s.launches.push({w:s.week,code:cities[draft.i].hub});
  s.cash -= cost;
  if (old) Object.assign(old, draft);
  else s.routes.push(draft);
  note("Vluchtplan " + cities[draft.i].id + " bevestigd");
  openPage(staffing().gap?"team":returnFleet?"jet":"routes");
  if(returnFleet&&page==="jet")$("panel").scrollTop=fleetScroll;
  if(returnRoutes&&page==="routes")$("panel").scrollTop=routeScroll;
}
function removeRoute(i) {
  if (freightUse(i, -1, true))
    return toast("Wacht tot de vracht is geleverd of trek je bod in.");
  if (confirm("Lease beëindigen en route sluiten?")) {
    s.cash -= 100*s.index;
    s.routes = s.routes.filter((r) => r.i != i);
    openPage("routes");
  }
}
