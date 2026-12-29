const { scenario } = require("./harness.cjs");

scenario("cargo simulation", () => {
for(let scenario of ['low','high','profitable']){
 start(123);survey('EU')
 let lot=s.freight.lots.find(l=>l.other[0][1]>freightCost(l)*1.08),lowest=lot.other[0][1]
 lot.bid=scenario=='low'?1:scenario=='high'?lowest+50:lowest-1
 while(s.week<lot.close)tick()
 let b=s.freight
 if(scenario=='high'){assert(!b.active.length);assert.equal(b.profit,0)}
 else{
 assert.equal(b.active.length,1)
 let c=report().cargo
 console.log(scenario,lot.bid,lowest,c.profit)
 assert(scenario=='low'?c.profit<0:c.profit>0)
 let r=s.routes.find(r=>r.i==lot.i),old=r.condition;r.condition=10
 assert(report().cargo.profit<c.profit);r.condition=old
 for(let i=0;i<lot.duration;i++){if(s.pending)resolve(false);tick()}
 assert.equal(b.total,lot.duration*lot.tons);assert.equal(b.active.length,0)
 }
 if(s.week<2)tick()
 assert.equal(s.studies.EU.week,2)
}
console.log('Freight and market checks passed')
});
