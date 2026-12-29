// Route planning, costs, passenger forecasting and weekly financial report.
function route(i, type) {
  return {
    i,
    type,
    freq: cities[i].d > 5000 ? 3 : 6,
    price: 100,
    condition: 96,
    age: 0,
    night: false,
  };
}
const mod = (k, c) =>
  s.events.reduce(
    (v, e) => v + (e.key == k && (!e.zone || e.zone == c?.zone) ? e.value : 0),
    0,
  );
function slots(i) {
  return s.market[cities[i].id].slots + s.settings[29] * 2;
}
function hours(r) {
  return (cities[r.i].d / 790 + 1.1) * 2 * r.freq;
}
function budget() {
  let a = s.settings;
  return (
    (93 + a[7] * 2 + a[10] * 3 + a[31] * 3 - a[3] * 3) *
    (s.tech.includes(2) ? 1.15 : 1)
  );
}
function access(i, t) {
  return (
    cities[i].d <= planes[t][2] && (t < 3 || s.tech.includes(t == 3 ? 1 : 4))
  );
}
function opening(i, t) {
  return s.index*(
    planes[t][5] +
    cities[i].fee * 15 +
    (cities[i].zone == "EU" ? 0 : 1250 - 170 * s.settings[32])
  );
}
function calc(r,staff=staffing(r)) {
  const a = s.settings,
    c = cities[r.i],
    m = s.market[c.id],
    p = planes[r.type],
    tech = (i) => +s.tech.includes(i);
  let season = Math.sin((s.week / 52) * Math.PI * 2 + m.season),
    d = c.d * (1 - 0.009 * a[36]),
    legs = r.freq * 2;
  let time = clamp(
    77 +
      s.morale * 0.09 +
      a[1] +
      a[5] +
      a[28] +
      a[39] -
      staff.errors * 65 -
      (100 - r.condition) * 0.45 +
      mod("time") +
      6 * tech(7),
    10,
    99,
  );
  let quality = clamp(
    34 +
      time * 0.34 +
      a[24] * 2 +
      a[26] * 2 +
      a[27] * 2 +
      a[30] * 1.4 -
      staff.errors * 75 -
      r.night * 5 +
      mod("quality"),
    5,
    100,
  );
  let price = (baseFare(c) * r.price) / 100;
  let weight = strength(r.freq,r.price) *
    (.50+s.rep/260+quality/320) * (1-r.night*.28) *
    (1+a[16]*.022+a[17]*.014*(1+season)+a[19]*.04*(r.age<10)+
     a[21]*.004*Math.min(15,s.routes.filter(x=>x.i!==r.i&&cities[x.i].hub===c.hub).length)+a[25]*.02+
     (c.zone!="EU")*.12*tech(3)+a[23]*.024) *
    Math.pow(r.price/100,a[20]*.09) * (r.condition>=20);
  if(!r.established&&r.age<10)weight*=.42+.058*r.age;
  let demand=splitMarket(c,weight).demand;
  let capacity = Math.floor(legs * p[1] * (1 - a[27] * 0.022)),
    pax = Math.floor(
      Math.min(capacity, demand) *
        (0.69 + time * 0.0031) *
        (r.condition < 20 ? 0 : 1),
    );
  let revenue =
    (pax * (price + a[18] * c.fee * 0.19) * (1 - 0.05 + a[38] * 0.008)) / 1000;
  let tons =
    legs *
    (0.27 + (p[3] * d) / 1000) *
    (1 - a[13] * 0.011 - 0.06 * tech(0)) *
    (r.condition >= 20);
  let co2 = tons * 3.16 * (1 - 0.1 * a[14]) * (1 - 0.2 * tech(6));
  let fuel =
    (tons *
      ((s.oil * (1 + mod("fuel")) * (1 - a[12] / 5) + (840 * a[12]) / 5) *
        (1 - a[15] * 0.012) +
        a[14] * 42)) /
    1000;
  let fees =
    legs * (0.82 + c.fee * 0.124) * (r.night ? 0.69 : 1) +
    legs * r.night * (0.55 - a[33] * 0.09) +
    co2 * 0.077 * (1 + mod("tax")) * (1 - 0.08 * a[34]);
  let service =
    (pax *
      (18 +
        a[24] * (1.9 - a[9] * 0.25) -
        a[11] * 0.72 -
        a[8] * 0.82 -
        4 * tech(5))) /
    1000;
  let crew=required(r).reduce((sum,n,i)=>sum+n*staff.teams[i].allocation,0);
  let errors=legs*staff.errors;
  service=(service+errors*1.6)*s.index;
  fees=(fees+Math.max(0,c.d-2500)*legs*.004)*s.index;
  fuel*=s.index;
  let lease=(p[4]+5+a[4]*1.4+(r.established?0:Math.max(0,10-r.age)*2.5))*s.index;
  let wear =
    (0.5 + hours(r) * 0.024) *
    (1 - a[2] * 0.043 - a[4] * 0.064 - a[37] * 0.041) *
    (1 + mod("wear"));
  let costs = lease + service + fees + crew + fuel;
  return {
    weight,
    time,
    quality,
    price,
    pax,
    load: pax / capacity,
    revenue,
    fuel,
    fees,
    crew,lease,errors,
    service,
    co2,
    profit: revenue - costs,
    wear,
  };
}
function report() {
  let staff=staffing(),rows = s.routes.map(r=>calc(r,staff)),
    sum = (k) => rows.reduce((v, r) => v + r[k], 0),
    n = rows.length;
  let overhead =
    (28 +
    s.settings.reduce(
      (v, x, i) => v + (i == 12 ? 0 : x * x * (i >= 36 ? 1.2 : 0.49)),
      0,
    ) +
    networkCost(n))*s.index +hubFees()+
    s.loan * s.econ.rate;
  let cargo = cargoReport();
  return {
    cargo,staff,errors:sum("errors"),
    profit: sum("profit") - overhead + cargo.profit,
    overhead,
    pax: sum("pax"),
    co2: sum("co2"),
    time: sum("time") / n,
    quality: sum("quality") / n,
    revenue: sum("revenue") + cargo.revenue,
    fuel: sum("fuel"),
    rows,
  };
}
