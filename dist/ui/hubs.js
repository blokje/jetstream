// Hub dashboard, investment confirmation and expansion.
function hub(f) {
  return basePanel()+`<h3>Netwerkprestaties</h3>
<div class="grid">${[
    ["Reizigers per week", num(f.pax)],
    ["Op tijd", num(f.time) + "%"],
    ["Klantoordeel", num(f.quality) + "/100"],
    ["Teamtevredenheid", num(s.morale) + "%"],
    ["CO₂ per week", num(f.co2) + " ton"],
    ["Brandstof per ton", "€ " + num(s.index*s.oil * (1 + mod("fuel")))],
  ]
    .map(([k, v]) => '<div class="card">' + row(k, v) + "</div>")
    .join("")}</div>
${btn("Nieuwe route plannen", "openPage('new')", "primary wide")}${btn("Campagne & kwartaalcontracten", "openPage('cup')", "soft wide")}${btn("Handleiding en opslag", "openPage('settings')", "soft wide")}`;
}
let pendingHub=null;
function basePanel(){
 return `<p>Iedere hub bedient een eigen groep bestemmingen. Eén retour per week gebruikt één hubslot én één slot op de bestemming. Nieuwe lijnen bouwen in tien weken hun klantenkring op.</p>
 <div class="grid">${Object.entries(bases).map(([code,name])=>{
   let h=s.bases[code],used=hubUse(code),cost=basePrice(code),recent=s.launches.filter(x=>x.code===code&&s.week-x.w<4).length;
   return `<div class="card"><small>${code} · ${cities.filter(c=>c.hub===code).length} bestemmingen</small><h3>${name}</h3>
   ${h?bar(used/h.cap)+'<p>'+used+' / '+h.cap+' retourvluchten · '+recent+' / '+(2+h.level)+' nieuwe lijnen in vier weken</p><p>'+money(hubRent(h)*s.index)+'/w · uitbreiding +40 slots en '+money(35*s.index)+'/w</p>':'<p>70 retourvluchten per week · '+money(85*s.index)+'/w</p>'}
   ${h&&h.level>=6?'<p>Maximale capaciteit</p>':pendingHub===code?hubConfirmation(code,h,cost):btn((h?"Uitbreiden":"Openen")+" · "+money(cost),"confirmBase('"+code+"')","soft wide",s.cash<cost)+(s.cash<cost?'<p class="neg">Nog '+money(cost-s.cash)+' nodig.</p>':'')}
   ${btn("Bestemmingen","browse.hub='"+code+"';browse.query='';browse.zone='';browse.free=false;openPage('new')","wide "+(h?"primary":"soft"))}</div>`
 }).join("")}</div>`
}
function hubConfirmation(code,h,cost){
 const cap=h?h.cap+40:70;
 return `<div class="card" role="group" aria-label="Hub bevestigen">
 <h3>${h?"Uitbreiding bevestigen":"Hub openen bevestigen"}</h3>
 ${row("Investering",money(cost))}
 ${row("Kas na investering",money(s.cash-cost))}
 ${row("Capaciteit per week",(h?h.cap+" → ":"")+cap+" retour")}
 ${row("Extra vaste kosten",money((h?35:85)*s.index)+"/w")}
 ${btn(h?"Bevestig uitbreiding":"Bevestig opening","executeBase('"+code+"')","primary wide",s.cash<cost)}
 ${btn("Annuleren","pendingHub=null;render()","soft wide")}
 </div>`;
}
function confirmBase(code){
 pendingHub=code;render();
}
function executeBase(code){
 if(pendingHub!==code)return;
 let wasOpen=!!s.bases[code];
 if(!buildHub(code)){
  pendingHub=null;render();toast("Hubwijziging niet mogelijk. Controleer kasgeld en capaciteit.");return;
 }
 pendingHub=null;render();
 toast(code+(wasOpen?" uitgebreid. Nieuwe capaciteit: ":" geopend. Capaciteit: ")+s.bases[code].cap+" retour/w");
}
