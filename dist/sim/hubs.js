// Hub slots, expansion and legacy network initialization.
function hubUse(code){return s.routes.reduce((sum,r)=>sum+(cities[r.i].hub===code?r.freq:0),0)}
function hubRent(h){return h?(h.code==="AMS"?0:85)+h.level*35:0}
function hubFees(){return Object.values(s.bases).reduce((sum,h)=>sum+hubRent(h),0)*s.index}
function basePrice(code){let h=s.bases[code];return (h?2400+1600*h.level:8500)*s.index}
function buildHub(code){
 let cost=basePrice(code),h=s.bases[code];
 if(!Object.hasOwn(bases,code)||!Number.isFinite(cost)||s.cash<cost||h?.level>=6)return false;
 s.cash-=cost;
 if(h){h.level++;h.cap+=40}
 else s.bases[code]={code,cap:70,level:0};
 note(code+" · "+(h?"Terminal uitgebreid":"Hub geopend"));
 return true;
}
function launchIssue(r){
 const code=cities[r.i].hub,h=s.bases[code],old=s.routes.find(x=>x.i===r.i);
 if(!h)return "Open eerst de hub in "+bases[code]+".";
 if(hubUse(code)+r.freq-(old?.freq||0)>h.cap)return "Niet genoeg hubslots. Verlaag de frequentie of breid je terminal uit.";
 let recent=s.launches.filter(x=>x.code===code&&s.week-x.w<4);
 if(!old&&recent.length>=2+h.level)return "Openingsteam vol. Nieuwe ruimte over "+(4-s.week+recent[0].w)+" w.";
 return "";
}
function initializeNetwork(){
 if(s.bases)return;
 s.bases={AMS:{code:"AMS",cap:Math.max(80,hubUse("AMS")),level:0}};
 s.target=Math.min(s.target,5);s.goodRun=0;s.leadRun=0;s.marketPct=0;
 s.launches=[];s.salesHistory=[];s.deals=[];s.lastDeal=-100;
 s.firms=airlines.map((_,id)=>({cash:6500+Math.round(random()*13000),profit:0,status:"actief",losses:0}));
 s.econ.history=[];s.econ.ranking=[];
 for(let [i,c] of cities.entries()){
   let m=s.market[c.id]??={size:.8+.4*random(),season:random()*6.28,slots:8+Math.floor(random()*14),lines:[],trend:0};
   m.origin??=m.size;
   if(i<41&&m.lines.length){for(let l of m.lines)l.freq=Math.min(l.freq,rivalLimit(c));continue}
   m.lines=[];
   let home=Object.keys(bases).indexOf(c.hub);
   let count=2+Math.floor(random()*2);
   for(let j=0;j<count;j++){
     let id=j===0&&random()<.83?home:j===1&&random()<.48?6+home:Math.floor(random()*PLAYER);
     while(m.lines.some(l=>l.id===id))id=(id+1)%PLAYER;
     m.lines.push({id,price:88+Math.floor(random()*26),freq:Math.min(rivalLimit(c),4+Math.floor(random()*5))});
   }
   m.rival=m.lines.reduce((a,l)=>a+strength(l.freq,l.price),0)/2;
 }
 for(let r of s.routes)r.established=true;
}
