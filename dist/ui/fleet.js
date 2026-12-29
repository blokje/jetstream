// Fleet dashboard and maintenance confirmation.
const fleetView={query:"",hub:"",type:"",filter:"",sort:"condition",desc:false,selected:null};
const fleetFields={name:"Toestel / route",condition:"Conditie",remaining:"Weken tot stilstand",util:"Inzet",lease:"Lease & onderhoud/w",profit:"Bijdrage/w"};
let pendingRevision=null;
function revisionCost(r){
 return Math.round((120+r.type*54)*(1-s.settings[6]*.1)*s.index);
}
function fleetStatus(r){
 return r.condition<20?"Aan de grond":r.condition<35?"Revisie nodig":r.condition<60?"Onderhoud plannen":"Operationeel";
}
function conditionColor(n){return n<20?"neg":n<60?"amber":"good"}
function fleetRows(f=report()){
 return s.routes.map((r,j)=>{
  let c=cities[r.i],out=f.rows[j],p=planes[r.type];
  return {r,c,p,name:"JS"+(101+r.i),condition:r.condition,remaining:Math.max(0,Math.ceil((r.condition-20)/Math.max(.001,out.wear))),util:hours(r)/budget(),lease:out.lease,profit:out.profit,out};
 });
}
function fleet(f){
 const rows=fleetRows(f),n=rows.length,ground=rows.filter(x=>x.condition<20).length,due=rows.filter(x=>x.condition>=20&&x.condition<35).length;
 return `<div class="manageMetrics">
 ${metric("Toestellen",num(n),num(n-ground)+" inzetbaar")}
 ${metric("Onderhoud urgent",num(due+ground),ground+" aan de grond",due+ground?"amber":"good")}
 ${metric("Gem. geplande inzet",num(100*rows.reduce((a,x)=>a+x.util,0)/Math.max(1,n))+"%","Van beschikbare vlieguren")}
 ${metric("Lease & onderhoud/w",money(rows.reduce((a,x)=>a+x.lease,0)),"Inclusief vaste onderhoudslasten")}
 </div>
 <div class="manageTools"><div class="row wrap">
 <input type="search" aria-label="Vloot zoeken" placeholder="Toestel, registratie, stad of code" value="${attr(fleetView.query)}" oninput="fleetView.query=this.value;refreshManagement('fleet')">
 ${selectList("Alle hubs",Object.fromEntries(Object.keys(s.bases).map(k=>[k,k])),fleetView.hub,"fleetView.hub=this.value;refreshManagement('fleet')")}
 ${selectList("Alle types",Object.fromEntries(planes.map((p,i)=>[i,p[0]])),fleetView.type,"fleetView.type=this.value;refreshManagement('fleet')")}
 ${selectList("Alle statussen",{ground:"Aan de grond",due:"Onder 35%",soon:"35 tot 60%",healthy:"Vanaf 60%",loss:"Verlieslatend",low:"Inzet < 60%"},fleetView.filter,"fleetView.filter=this.value;refreshManagement('fleet')")}
 ${btn("Wis filters","clearManagement('fleet')","soft")}
 </div><div class="row wrap">${bulkMaintenance()}${btn("Nieuwe route","openPage('new')","soft")}</div>
 ${pendingRevision==="all"?revisionConfirmation("all"):""}
 </div><p class="manageHint">Onder 20% valt een toestel uit. De vaste lasten blijven doorlopen. Selecteer een toestel voor onderhoud en vluchtplanning.</p>
 <div id="fleetResults">${fleetTable(rows)}</div>`;
}
function fleetTable(rows=fleetRows()){
 let v=fleetView,total=rows.length;
 rows=orderManagement(rows.filter(x=>{
  let {r,c,p,condition,util,profit}=x;
  return (!v.hub||v.hub===c.hub)&&(v.type===""||+v.type===r.type)&&matches(v.query,[x.name,p[0],pair(c),c.name,bases[c.hub]].join(" "))&&(!v.filter||({ground:condition<20,due:condition<35,soon:condition>=35&&condition<60,healthy:condition>=60,loss:profit<0,low:util<.6})[v.filter]);
 }),v);
 return `<div class="row between summaryLine"><b>${rows.length} van ${total} toestellen</b><span>Gefilterde weekbijdrage <b class="${color(rows.reduce((a,x)=>a+x.profit,0))}">${money(rows.reduce((a,x)=>a+x.profit,0))}</b></span></div>
 <div class="manageTableWrap" tabindex="0" aria-label="Vlootoverzicht"><table class="manageTable fleetTable"><thead><tr>${managementHead(fleetFields,v,"fleet")}<th scope="col">Actie</th></tr></thead><tbody>
 ${rows.map(x=>{
  let {r,c,p,name,condition,remaining,util,lease,profit}=x,cl=conditionColor(condition),selected=v.selected===r.i;
  return `<tr class="${selected?"manageSelected":""}"><td><b>${name} · ${p[0]}</b><small>${pair(c)} · ${c.name}</small></td>
  <td><b class="${cl}">${num(condition)}%</b><div class="manageBar ${cl}"><i style="width:${clamp(condition,0,100)}%"></i></div><small class="${cl}">${fleetStatus(r)}</small></td>
  <td>${remaining}</td><td>${num(100*util)}%<small>${hours(r).toFixed(1)} / ${budget().toFixed(1)} u</small></td>
  <td>${money(lease)}</td><td class="${color(profit)}"><b>${money(profit)}</b></td><td>${btn(selected?"Sluiten":"Beheren","selectManagement('fleet',"+r.i+")","soft")}</td></tr>
  ${selected?`<tr class="manageDetail"><td colspan="7">${fleetDetail(x)}</td></tr>`:""}`;
 }).join("")||'<tr><td colspan="7" class="manageEmpty">Geen toestellen gevonden.</td></tr>'}</tbody></table></div>`;
}
function fleetDetail(x){
 const {r,p,out,remaining}=x;
 return `<div class="manageDetailContent"><h3>${x.name} · ${p[0]}</h3><div class="manageFacts">
 ${row("Stoelen / bereik",p[1]+" / "+num(p[2])+" km")}
 ${row("Retourvluchten per week",r.freq)}
 ${row("Bezetting",num(out.load*100)+"%")}
 ${row("Verwachte slijtage per week",out.wear.toFixed(2)+" procentpunt")}
 ${row("Geschat tot stilstand",remaining+" weken")}
 ${row("Revisiekosten",money(revisionCost(r)))}
 </div><div class="row wrap">${btn("Revisie plannen","confirmRevision("+r.i+")","primary",r.condition>=100||s.cash<revisionCost(r))}${btn("Vlucht aanpassen","edit("+r.i+")","soft")}</div>
 ${pendingRevision===r.i?revisionConfirmation(r.i):""}</div>`;
}
function revisionTargets(id){
 return s.routes.filter(r=>id==="all"?r.condition<35:r.i===id&&r.condition<100);
}
function confirmRevision(id){
 pendingRevision=id;render();
}
function revisionConfirmation(id){
 const targets=revisionTargets(id),cost=targets.reduce((a,r)=>a+revisionCost(r),0);
 return `<div class="card"><h3>Revisie bevestigen</h3>${row("Toestellen",targets.length)}${row("Totale kosten",money(cost))}${row("Kas na revisie",money(s.cash-cost))}<p>Herstel conditie naar 100%.</p><div class="row wrap">
 ${btn("Bevestig revisie","executeRevision("+JSON.stringify(id).replaceAll('"',"'")+")","primary",!targets.length||s.cash<cost)}
 ${btn("Annuleren","pendingRevision=null;render()","soft")}</div></div>`;
}
function executeRevision(id){
 if(pendingRevision!==id)return;
 let targets=revisionTargets(id),cost=targets.reduce((a,r)=>a+revisionCost(r),0);
 pendingRevision=null;
 if(!targets.length||s.cash<cost){render();return toast("Revisie niet mogelijk.");}
 s.cash-=cost;targets.forEach(r=>r.condition=100);render();toast(targets.length+" toestel(len) gereviseerd.");
}
function bulkMaintenance(){
 let due=revisionTargets("all"),cost=due.reduce((sum,r)=>sum+revisionCost(r),0);
 return due.length?btn(due.length+" toestellen onder 35% reviseren · "+money(cost),"confirmRevision('all')","primary",s.cash<cost):"";
}
