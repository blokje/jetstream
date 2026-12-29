// Economic cycles, competition and network-wide coordination costs.
// Rivals compete for one pool of travellers on each route.
const phases=["Herstel","Hoogconjunctuur","Afkoeling","Recessie"];
const tactics=["Prijsvechter","Frequentie","Zakelijk","Premium","Vakanties","Prijsvechter","Regionaal"];
const baseFare=c=>(72+c.d*.068+c.fee*1.35)*s.index;
function initEconomy(){
 if(s.econ)return;
 const e=s.econ={phase:0,left:5+Math.floor(random()*4),index:100,cost:100,rate:.002,regions:{},moves:[],history:[],ranking:[],week:s.week};
 for(const c of cities){
   e.regions[c.zone]??=100;
   const m=s.market[c.id];if(!m)continue;m.origin=m.size;m.lines=[];m.trend=0;
   let first=Math.floor(random()*airlines.length);
   for(let j=0;j<2;j++)m.lines.push({id:(first+j*3)%airlines.length,price:87+Math.floor(random()*30),freq:4+Math.floor(random()*4)});
 }
}
function rivalLimit(c){return Math.min(12,Math.floor(108/(2*(c.d/790+1.1))))}
function pool(c){
 let m=s.market[c.id],e=s.econ;
 return Math.round(2.95*c.p*m.size*(1+.21*Math.sin(s.week/52*2*Math.PI+m.season))*e.index*e.regions[c.zone]/10000*Math.max(.2,1+mod('demand',c)));
}
function strength(freq,price){return Math.pow(freq/6,.78)*Math.pow(100/price,3.55)}
function splitMarket(c,own){
 const lines=s.market[c.id].lines;
 const weights=lines.map(l=>strength(l.freq,l.price));
 const total=weights.reduce((a,b)=>a+b,own+.15);
 const unit=pool(c)/total;
 return {demand:own*unit,others:lines.map((l,i)=>Math.floor(Math.min(unit*weights[i],l.freq*(c.d>4800?520:300))))};
}
function scoreboard(){
 let staff=staffing(),board=[...airlines,"Jetstream"].map((name,id)=>({name,id,pax:0,sales:0,expenses:0,count:0,flights:0}));
 for(const c of cities){
   let r=s.routes.find(x=>cities[x.i]===c),f=r?calc(r,staff):null;
   if(f){let a=board[PLAYER];a.count++;a.pax+=f.pax;a.sales+=f.revenue;a.flights+=r.freq}
   let allocation=splitMarket(c,f?.weight||0);
   s.market[c.id].lines.forEach((l,i)=>{
     let a=board[l.id],n=allocation.others[i];
     a.expenses+=(l.freq*(12+c.d*.015+s.oil*.004)+n*.023+30)*s.index;a.count++;a.pax+=n;a.sales+=n*baseFare(c)*l.price/100000;a.flights+=l.freq;
   });
 }
 let total=board.reduce((sum,a)=>sum+a.pax,0);
 return board.sort((a,b)=>b.pax-a.pax).map((a,i)=>({...a,rank:i+1,share:100*a.pax/Math.max(1,total)}));
}
function moveMarket(f){
 let e=s.econ,roll=()=>random()-.5;
 let live=scoreboard();e.ranking=standings(live);corporateWeek(live);
 e.history.push([e.index,e.cost,s.index*s.oil*(1+mod("fuel")),e.ranking.find(a=>a.id===PLAYER).share]);if(e.history.length>26)e.history.shift();
 if(--e.left<=0){
   e.phase=(e.phase+1)%4;e.left=6+Math.floor(random()*8);
   note("Economie · "+phases[e.phase]);
 }
 e.index=clamp(.76*e.index+.24*[103,122,94,76][e.phase]+roll()*8,70,130);
 e.rate=clamp(.0007+s.inflation*.0004+[0,.0007,.0004,-.0002][e.phase],.001,.005);
 s.oil=clamp(.86*s.oil+.14*[765,1030,930,640][e.phase]+roll()*185,420,1450);
 for(let z in e.regions)e.regions[z]=clamp(100+(e.regions[z]-100)*.78+roll()*24,73,130);
 function record(c,l,msg){
   e.moves.unshift({w:s.week+1,id:l.id,i:cities.indexOf(c),msg});
 }
 for(const [i,c] of cities.entries()){
   let m=s.market[c.id],ri=s.routes.findIndex(x=>x.i==i),r=s.routes[ri],stats=f.rows[ri];
   m.trend=.55*m.trend+roll()*.16;
   m.size=clamp(.9*m.size+.1*m.origin+m.trend,.64,1.48);
   let leader=m.lines[Math.floor(random()*m.lines.length)],pressure=stats&&stats.profit>35&&stats.load>.8;
   let heat=pool(c)/((m.lines.reduce((a,l)=>a+l.freq,0)+(r?.freq||0))*(c.d>4800?520:300));
   if(m.lines.length<4&&(pressure||heat>1.45)&&random()<(pressure?.24:.08)){
     let candidates=airlines.map((_,j)=>j).filter(j=>s.firms[j].status==="actief"&&!m.lines.some(l=>l.id===j));
     let entrant={id:candidates[Math.floor(random()*candidates.length)],freq:4,price:90+Math.floor(random()*14)};
     entrant.freq=Math.min(4,rivalLimit(c));m.lines.push(entrant);record(c,entrant,"opent "+entrant.freq+" retourvluchten per week");
   }else if(m.lines.length>1&&heat<.69&&random()<.22){
     m.lines.splice(m.lines.indexOf(leader),1);record(c,leader,"verlaat de route");
   }else if(random()<(r?.58:.19)){
     let prev=leader.price,tariff=[87,101,110,118,97,90,104][leader.id%7];
     if(pressure)tariff=Math.min(tariff,r.price-6);
     if(r&&r.price<90&&tariff<100)tariff=r.price-3;
     leader.price=clamp(Math.round(.35*prev+.65*tariff+roll()*18+(heat-1)*11),74,145);
     let change=heat>1.08||pressure?1:heat<.85?-1:0;
     let prevFreq=leader.freq;leader.freq=clamp(prevFreq+change,2,rivalLimit(c));
     if(Math.abs(prev-leader.price)>=4||prevFreq!==leader.freq)
       record(c,leader,"€ "+Math.round(baseFare(c)*prev/100)+" → € "+Math.round(baseFare(c)*leader.price/100)+" · "+prevFreq+" → "+leader.freq+" retour/w");
   }
   m.rival=m.lines.reduce((v,l)=>v+strength(l.freq,l.price),0)/2;
 }
 e.moves.length=Math.min(180,e.moves.length);
}
function networkCost(n){
 let extra=Math.max(0,n-4);
 return n*3+extra*Math.min(46,14+extra*3)*(1-s.settings[39]*.05);
}
