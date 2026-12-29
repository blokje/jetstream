const { scenario } = require("./harness.cjs");

scenario("network simulation", () => {
start(42);
assert.equal(new Set(["AMS",...cities.map(c=>c.id)]).size,250);
assert.equal(airlines.length,25);
assert.equal(scoreboard().length,26);
let j=cities.findIndex(c=>c.hub==="JFK");
assert(launchIssue(route(j,1)));
s.cash=1e6;
buildHub("JFK");assert.equal(launchIssue(route(j,1)),"");
s.launches.push({code:"JFK",w:0},{code:"JFK",w:0});
assert(launchIssue(route(j,1)));
buildHub("JFK");assert.equal(launchIssue(route(j,1)),"");
for(let w=0;w<14;w++){if(s.pending)resolve(false);tick()}
assert.equal(s.salesHistory.length,13);
const prior=standings().find(a=>a.id===PLAYER).pax;
s.routes.push(route(j,1));
assert.equal(standings().find(a=>a.id===PLAYER).pax,prior);
for(let code in bases)for(let k=0;k<7;k++)buildHub(code);
s.tech=[1,4];
const id=s.firms.findIndex((f,i)=>f.status==="actief"&&!offerFor(i).issue);
assert(id>=0);
let deal=offerFor(id),before=s.routes.length,balance=s.cash;
assert(buyAirline(id));assert.equal(s.cash,balance-deal.cost);
assert.equal(s.routes.length,before+deal.acquired.length);
assert.equal(assets(id).length,0);
assert(!buyAirline(id));
let active=s.firms.flatMap((f,i)=>f.status==="actief"?[i]:[]);
retire(active[0],active[1]);retire(active[2],null);
assert(!assets(active[0]).length&&!assets(active[2]).length);
for(let m of Object.values(s.market)){
 assert(m.lines.length);assert.equal(new Set(m.lines.map(l=>l.id)).size,m.lines.length)
}
assert(Number.isFinite(report().profit));
console.log("Network, standings, merger, acquisition, insolvency passed")
});
