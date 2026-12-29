// Personnel dashboard and hiring/dismissal actions.
const teamView={query:"",filter:"",sort:"gap",desc:true,selected:null};
const teamFields={name:"Afdeling",count:"Vast",flex:"Extern",need:"Nodig",gap:"Open",idle:"Over",skill:"Ervaring",cost:"Kosten/w"};
function teamPanel(f){
 const t=f.staff,own=t.teams.reduce((n,x)=>n+x.count,0),need=t.teams.reduce((n,x)=>n+x.need,0);
 return `<div class="manageMetrics">
 ${metric("Vast personeel",num(own),money(t.payroll)+"/w")}
 ${metric("Extern personeel",num(t.external),money(t.outsourced)+"/w")}
 ${metric("Open vacatures",num(t.gap),num(need)+" benodigde medewerkers",t.gap?"neg":"good")}
 ${metric("Overbezetting",num(t.idle),"Vast zonder benodigde inzet",t.idle?"amber":"")}
 ${metric("Moraal",num(s.morale)+"/100","Gehele maatschappij")}
 ${metric("Ervaring",percent(need?t.experience:0),need?percent(t.errors)+" verwachte fouten":"Geen actieve inzet")}
 </div>
 ${t.gap?`<div class="manageAlert neg">De klok staat stil. Neem nog ${num(t.gap)} medewerkers aan of schakel inhuur in.</div>`:""}
 <div class="manageTools"><div class="row wrap">
 <input type="search" aria-label="Afdeling zoeken" placeholder="Zoek afdeling" value="${attr(teamView.query)}" oninput="teamView.query=this.value;refreshManagement('team')">
 ${selectList("Alle afdelingen",{gap:"Open vacatures",external:"Met inhuur",idle:"Overbezetting",own:"Volledig in eigen beheer"},teamView.filter,"teamView.filter=this.value;refreshManagement('team')")}
 ${btn("Wis filters","clearManagement('team')","soft")}${btn("Personeelsbeleid","openPage('policy');tab=0;render()","soft")}
 </div></div>
 <p class="manageHint">Kies een afdeling om mensen aan te nemen, ontslagkosten te bekijken of inhuur te regelen. Inhuur kost 42% meer per bezette plek; vaste salarissen lopen ook bij overbezetting door.</p>
 <div id="teamResults">${teamTable(t)}</div>
 <div class="card manageFacts">${row("Totale personeelskosten per week",money(t.total))}${row("Verwachte afhandelingsfouten per week",Number.isFinite(f.errors)?f.errors.toFixed(1):"0")}${row("Betaalde ontslagvergoedingen",money(s.severance))}${row("Volgende loon- en kostenindexatie",s.inflation.toFixed(1).replace(".",",")+"% over "+(52-s.week%52)+" weken")}</div>`;
}
function teamTable(t){
 const v=teamView;
 const rows=orderManagement(t.teams.map((x,i)=>({...x,i,name:roles[i][0],gap:x.missing-x.flex,idle:Math.max(0,x.count-x.need),cost:x.own+x.contract})).filter(x=>matches(v.query,x.name)&&(!v.filter||({gap:x.gap>0,external:x.flex>0,idle:x.idle>0,own:x.need>0&&x.count>=x.need})[v.filter])),v);
 return `<div class="row between summaryLine"><b>${rows.length} van ${roles.length} afdelingen</b><span>${num(rows.reduce((a,x)=>a+x.gap,0))} open · ${money(rows.reduce((a,x)=>a+x.cost,0))}/w</span></div>
 <div class="manageTableWrap" tabindex="0" aria-label="Personeelsoverzicht"><table class="manageTable teamTable"><thead><tr>${managementHead(teamFields,v,"team")}<th scope="col">Actie</th></tr></thead><tbody>
 ${rows.map(x=>{
 const selected=v.selected===x.i;
 return `<tr class="${selected?"manageSelected":""}"><td><b>${x.name}</b><small>${s.team[x.i].external?"Inhuur toegestaan":"Geen inhuur"}</small></td>
 <td>${num(x.count)}</td><td>${num(x.flex)}</td><td>${num(x.need)}</td><td class="${x.gap?"neg":"good"}"><b>${num(x.gap)}</b></td><td class="${x.idle?"amber":""}">${num(x.idle)}</td><td>${x.count?percent(x.skill):"n.v.t."}</td><td>${money(x.cost)}</td>
 <td>${btn(selected?"Sluiten":"Beheren","selectManagement('team',"+x.i+")","soft")}</td></tr>
 ${selected?`<tr class="manageDetail"><td colspan="9">${teamDetail(x)}</td></tr>`:""}`;
 }).join("")||'<tr><td colspan="9" class="manageEmpty">Geen afdelingen gevonden.</td></tr>'}</tbody></table></div>`;
}
function teamDetail(x){
 const i=x.i,role=s.team[i],name=x.name;
 return `<div class="manageDetailContent"><h3>${name}</h3>
 <div class="manageFacts">${row("Vast per maand",money(wage(i)))}${row("Extern equivalent per maand",money(wage(i)*1.42))}${row("Lonen per week",money(x.own))}${row("Inhuur per week",money(x.contract))}
 ${row("Besparing bij invullen alle ingehuurde plekken",money(x.flex*x.rate*.42)+"/w")}</div>
 <div class="staffCoverage" role="img" aria-label="${Math.min(x.count,x.need)} vast, ${x.flex} extern, ${x.gap} open">
 <i style="width:${100*Math.min(x.count,x.need)/Math.max(1,x.need)}%"></i><i style="width:${100*x.flex/Math.max(1,x.need)}%"></i><i style="width:${100*x.gap/Math.max(1,x.need)}%"></i></div>
 <p>${num(Math.min(x.count,x.need))} vast in gebruik · ${num(x.flex)} extern · ${num(x.gap)} open</p>
 <label class="row setting"><input type="checkbox" ${role.external?"checked":""} onchange="s.team[${i}].external=this.checked;render()"> Tekorten automatisch uitbesteden</label>
 ${x.missing?`<div class="row wrap staffHire"><label for="hire${i}">Aantal aannemen (max. ${num(x.missing)})</label><input type="number" aria-label="Aantal aannemen ${name}" id="hire${i}" value="${x.missing}" min="1" max="${x.missing}">${btn("Aannemen","hireTeam("+i+")","primary")}</div>`:""}
 <h3>Vaste medewerkers per instroomweek</h3>
 ${role.groups.length?role.groups.map((g,j)=>{
 const id=i+"_"+j;
 return `<div class="setting staffCohort"><div class="row wrap"><div class="grow"><b>${num(g.n)} medewerkers</b><p>${s.week-g.start} weken in dienst · ${money(severance(i,j,1))} ontslag per persoon</p></div>
 <label for="leave${id}" class="muted">Aantal</label><input aria-label="Aantal ontslaan ${name}" type="number" min="1" max="${g.n}" value="1" id="leave${id}" oninput="showFee(${i},${j})">${btn("Ontslag bekijken","showFee("+i+","+j+")","soft")}</div><div id="fee${id}"></div></div>`;
 }).join(""):"<p>Geen vaste medewerkers.</p>"}</div>`;
}
function hireTeam(i){
 let n=$("hire"+i).valueAsNumber;
 if(!Number.isInteger(n)||n<1||n>staffing().teams[i].missing)return toast("Kies een heel aantal binnen de open bezetting.");
 recruit(i,n);render();toast(n+" aangenomen");
}
function showFee(i,j){
 let id=i+"_"+j,n=$("leave"+id).valueAsNumber,cost=severance(i,j,n),el=$("fee"+id);
 if(!Number.isFinite(cost)){el.textContent="Kies een geldig aantal.";return}
 let t=staffing().teams[i],remaining=t.count-n,shortage=Math.max(0,t.need-remaining);
 let flex=s.team[i].external?shortage:0,delta=(remaining+1.42*flex)*t.rate-t.own-t.contract;
 el.innerHTML=`<p>Drie actuele maandsalarissen per dienstjaar, naar rato per week.</p>
 ${row("Eenmalige vergoeding",money(cost))}
 <p>Na ontslag blijven ${remaining} vaste medewerkers over. ${flex} extern · ${shortage-flex} open. Loon en inhuur per week veranderen met ${delta>0?"+":""}${money(delta)}.</p>
 ${cost>Math.max(0,s.cash)?'<p class="neg">Onvoldoende kasgeld.</p>':btn("Bevestig ontslag van "+n,"finishDismiss("+i+","+j+","+n+")","soft neg")}`
}
function finishDismiss(i,j,n){
 if(dismiss(i,j,n)){render();toast("Ontslag verwerkt");}
}
function staffingPreview(r){
 let t=staffing(r),diff=t.total-staffing().total;
 return `<div class="card"><small>Bezetting na bevestiging</small>
 ${row("Inhuur in je netwerk",t.external+" medewerkers")}
 ${row("Vaste medewerkers zonder inzet",t.idle)}
 ${row("Wijziging totale weekkosten personeel",(diff>0?"+":"")+money(diff))}
 ${t.gap?'<p class="neg">Nog '+t.gap+' mensen nodig. Regel de bezetting na bevestiging bij Team. De prognose bevat hun kosten nog niet.</p>':''}</div>`
}
