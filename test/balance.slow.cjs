const { scenario } = require("./harness.cjs");

scenario("balance.slow simulation", () => {
for(let active of [false,true]){
 let balances=[],failed=0,negative=0
 for(let seed=0;seed<10;seed++){
 start(seed);for(let i of [3,5,6,9,10]){s.routes.push(route(i,1));s.cash-=opening(i,1)}
 for(let w=0;w<520&&!s.dead;w++){
 if(s.pending)resolve(false)
 if(active&&w%3==0)for(let r of s.routes){
 let best=-Infinity,choice
 for(let freq of [3,5,7,9,11])for(let price of [82,94,105,117,131]){
 if(freq>slots(r.i)||hours({...r,freq})>budget())continue;let p=calc({...r,freq,price}).profit
 if(p>best){best=p;choice={freq,price}}
 }
 Object.assign(r,choice)
 }
 for(let r of s.routes)if(r.condition<32){s.cash-=Math.round((120+r.type*54)*.8);r.condition=100}
 tick();assert(Number.isFinite(s.cash));if(s.history.at(-1)[1]<0)negative++
 }
 assert(s.dead||s.won);assert(s.econ.moves.length);assert(Math.abs(scoreboard().reduce((v,a)=>v+a.share,0)-100)<.001);balances.push(s.cash);failed+=+!!s.dead
 }
 assert(active?failed<5:failed>0);console.log(active,balances.reduce((a,b)=>a+b)/10,failed,negative)
}
start(123)
for(let i=0;i<520&&!s.dead;i++){if(s.pending)resolve(false);tick()}
assert(s.dead)
console.log('Bankruptcy OK')
});
