// Corporate standings, deals, mergers and insolvency.
function standings(live=scoreboard()){
 let samples=s.salesHistory;
 if(!samples.length)return live;
 let result=live.filter(a=>a.id===PLAYER||s.firms[a.id].status==="actief").map(a=>({...a,pax:samples.reduce((sum,week)=>sum+week[a.id],0)/samples.length}));
 let total=result.reduce((a,b)=>a+b.pax,0);
 return result.sort((a,b)=>b.pax-a.pax).map((a,i)=>({...a,rank:i+1,share:a.pax*100/Math.max(1,total)}));
}
function dealLog(msg){
 s.deals.unshift("W"+(s.week+1)+" · "+msg);s.deals.length=Math.min(40,s.deals.length);note(msg)
}
function assets(id){
 return cities.flatMap((c,i)=>{
   let line=s.market[c.id].lines.find(l=>l.id===id);
   return line?[{i,line}]:[];
 });
}
function offerFor(id){
 let firm=s.firms[id];
 if(!firm||firm.status!=="actief")return null;
 let acquired=[],duplicates=0,baseSlots={},issue="",cost=2500;
 for(let {i,line} of assets(id)){
   let c=cities[i];
   if(s.routes.some(r=>r.i===i)){duplicates++;cost+=220;continue}
   let type=planes.findIndex((p,j)=>j>0&&access(i,j));
   if(type<0){issue="Eerst langeafstandscertificaten behalen.";continue}
   let r=route(i,type);
   r.freq=Math.min(line.freq,slots(i),Math.floor(budget()/hours({...r,freq:1})));
   r.price=line.price;r.established=true;r.age=20;
   acquired.push(r);cost+=opening(i,type)/s.index*1.35;
   baseSlots[c.hub]=(baseSlots[c.hub]||0)+r.freq;
 }
 for(let [code,n] of Object.entries(baseSlots)){
   if(!s.bases[code])issue="Open eerst de hub "+code+".";
   else if(hubUse(code)+n>s.bases[code].cap)issue="Onvoldoende slots op "+code+".";
 }
 cost=cost*s.index+Math.max(0,firm.profit)*26;
 if(s.week-s.lastDeal<26)issue="Integratie loopt nog "+(26-s.week+s.lastDeal)+" weken.";
 if(!acquired.length&&!duplicates)issue="Geen routes beschikbaar.";
 return {cost,acquired,duplicates,issue};
}
function retire(id,buyer){
 let seller=s.firms[id];
 seller.status=buyer==null?"failliet":buyer===PLAYER?"overgenomen door Jetstream":"gefuseerd met "+airlines[buyer];
 for(let {i,line} of assets(id)){
   let m=s.market[cities[i].id];
   m.lines=m.lines.filter(x=>x.id!==id);
   if(buyer!=null&&buyer!==PLAYER){
     let existing=m.lines.find(x=>x.id===buyer);
     if(existing)existing.freq=Math.min(rivalLimit(cities[i]),existing.freq+line.freq);
     else m.lines.push({...line,id:buyer});
   }
   if(!m.lines.length){
     let candidates=s.firms.flatMap((f,j)=>f.status==="actief"?[j]:[]);
     if(candidates.length)m.lines.push({id:candidates[Math.floor(random()*candidates.length)],freq:3,price:104});
   }
 }
 dealLog(airlines[id]+" · "+seller.status);
}
function acquisitionIssue(id,bid=offerFor(id)){
 if(!bid)return "Deze maatschappij is niet meer beschikbaar voor overname.";
 if(bid.issue)return bid.issue;
 if(!Number.isFinite(bid.cost)||bid.cost<=0||!Number.isFinite(s.cash))return "Overnameprijs niet beschikbaar.";
 if(s.cash<bid.cost)return "Onvoldoende kasgeld.";
 if(s.firms.filter(f=>f.status==="actief").length<=8)return "Mededinging blokkeert verdere overnames.";
 return "";
}
function buyAirline(id){
 let bid=offerFor(id);
 if(acquisitionIssue(id,bid))return false;
 s.cash-=bid.cost;s.routes.push(...bid.acquired);s.lastDeal=s.week;retire(id,PLAYER);return true;
}
function corporateWeek(live){
 let amounts=Array(PLAYER+1).fill(0);
 for(let a of live){
   amounts[a.id]=a.pax;
   if(a.id===PLAYER)continue;
   let firm=s.firms[a.id];if(firm.status!=="actief")continue;
   firm.profit=a.sales-a.expenses-(95+18*a.count)*s.index;
   firm.cash+=firm.profit;
   firm.losses=firm.profit<0?firm.losses+1:0;
 }
 s.salesHistory.push(amounts);if(s.salesHistory.length>13)s.salesHistory.shift();
 const player=standings(live).find(a=>a.id===PLAYER);
 s.marketPct=player.share;
 s.goodRun=s.currentProfit>0?s.goodRun+1:0;
 s.leadRun=s.goodRun&&player.rank===1&&s.salesHistory.length===13?s.leadRun+1:0;
 if(s.week%13!==12)return;
 let active=live.filter(a=>a.id!==PLAYER&&s.firms[a.id].status==="actief");
 if(active.length<=8)return;
 let weak=active.slice().sort((a,b)=>s.firms[a.id].cash-s.firms[b.id].cash)[0];
 let seller=s.firms[weak.id];
 let buyer=active.find(a=>a.id!==weak.id&&s.firms[a.id].cash>12000+Math.abs(seller.cash));
 if(seller.cash<0){
   if(buyer&&random()<.48){s.firms[buyer.id].cash-=5000-seller.cash;retire(weak.id,buyer.id)}
   else retire(weak.id,null);
 }else if(seller.losses>4&&buyer&&random()<.4){
   s.firms[buyer.id].cash-=8000;retire(weak.id,buyer.id)
 }
}
