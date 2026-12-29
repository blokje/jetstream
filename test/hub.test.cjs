const { scenario } = require("./harness.cjs");

scenario("hub actions", () => {
let rendered, message;
render = () => { rendered = basePanel(); };
toast = (m) => { message = m; };
start(42);
let cash = s.cash, cap = s.bases.AMS.cap, fee = basePrice("AMS");
confirmBase("AMS");
assert(rendered.includes("Bevestig uitbreiding"));
assert(rendered.includes(cap + " → " + (cap + 40)));
assert.equal(s.cash,cash);
executeBase("AMS");
assert.equal(s.bases.AMS.cap,cap+40);
assert.equal(s.bases.AMS.level,1);
assert.equal(s.cash,cash-fee);
assert(message.includes("uitgebreid"));
assert(!rendered.includes("Bevestig uitbreiding"));
executeBase("AMS");
assert.equal(s.cash,cash-fee); // A second click cannot purchase again.
s.cash=30000;
cash=s.cash;fee=basePrice("JFK");
confirmBase("JFK");
assert(rendered.includes("Bevestig opening"));
assert(!s.bases.JFK);
pendingHub=null;render();
executeBase("JFK");
assert.equal(s.cash,cash);
assert(!s.bases.JFK); // Cancellation.
confirmBase("JFK");executeBase("JFK");
assert.equal(s.cash,cash-fee);
assert.equal(s.bases.JFK.cap,70);
assert(message.includes("geopend"));
assert(rendered.includes("0 / 70 retourvluchten"));
assert.equal(launchIssue(route(cities.findIndex(c=>c.hub==="JFK"),1)),"");
s.cash=0;
assert(!buildHub("DXB"));
confirmBase("DXB");executeBase("DXB");
assert(!s.bases.DXB);
assert(message.includes("niet mogelijk"));
s.bases.AMS.level=6;s.cash=1e6;
assert(!buildHub("AMS"));
assert(basePanel().includes("Maximale capaciteit"));
assert(Number.isFinite(report().profit));
console.log("Hub confirmation, expansion, opening, cancellation, repeat click, funds and limit checks passed");
});
