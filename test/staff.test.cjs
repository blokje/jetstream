const { scenario } = require("./harness.cjs");

scenario("staff simulation", () => {
start(42);
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,[x,y].join(' vs '));
const contractor=staffing();
assert(contractor.external>0);
s.team[0].external=false;
tick();assert.equal(s.week,0);
recruit(0,1);
assert(staffing().gap>0);
staffing().teams.forEach((t,i)=>recruit(i,t.missing));
const fresh=staffing();
near(fresh.payroll*1.42,contractor.outsourced);
assert.equal(fresh.external,0);
near(report().rows.reduce((v,r)=>v+r.crew,0),fresh.total);
const growth=1+s.inflation/100;
const openingCost=opening(5,1);
for(let w=0;w<52;w++){
 if(s.pending)resolve(false);
 tick();
 if(w===25)near(severance(0,0,1),wage(0)*1.5);
 if(w===50)near(s.index,1);
}
assert.equal(s.week,52);
near(s.index,growth);
near(opening(5,1),growth*openingCost);
near(staffing().payroll,fresh.payroll*growth);
near(severance(0,0,1),wage(0)*3);
assert(staffing().errors<fresh.errors);
const experienced=JSON.stringify(s);
s.pending=null;tick();
const morale=s.morale;
s=JSON.parse(experienced);
s.team.forEach(role=>role.groups.forEach(g=>g.start=s.week));
s.pending=null;tick();assert(s.morale<morale);
s=JSON.parse(experienced);
let fee=severance(0,0,1),cash=s.cash;
assert(dismiss(0,0,1));near(s.cash,cash-fee);
assert.equal(staffing().gap,1);
s.team[0].external=true;
assert.equal(staffing().external,1);
s.routes.pop();assert(staffing().idle>0);
assert(!dismiss(1,0,999999));
console.log("Staff, inflation, experience and severance passed");
});
