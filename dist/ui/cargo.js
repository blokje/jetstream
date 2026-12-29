// Freight tender interface and bid actions.
function freight(f) {
  let b = s.freight;
  return (
    `<div class="tabs">${["Aanbestedingen", "In uitvoering", "Gunningen"].map((l, i) => btn(l, "cargoTab=" + i + ";render()", cargoTab == i ? "primary" : "soft")).join("")}</div>
 <div class="card">${row("Vrachtbijdrage per week", money(f.cargo.profit))}${row("Geleverd", num(b.total) + " ton")}${row("Cumulatief resultaat", money(b.profit))}</div>` +
    (cargoTab == 0
      ? `<p>Bied per ton op de vrije ruimte in je passagierstoestellen. Het laagste bod wint. Bij gelijkspel wint de gevestigde vervoerder. Je tarief staat vast, de kosten bewegen mee met de olieprijs. Nieuwe ladingen om de drie weken.</p>` +
        b.lots
          .map((l) => {
            let c = cities[l.i],
              cost = freightCost(l),
              r = s.routes.find((r) => r.i == l.i),
              free = (r ? freightSpace(r) : 0) - freightUse(l.i, l.id, true);
            return `<div class="card">${row("<b>" + shippers[l.kind] + " → " + c.id + "</b>", "Nog " + (l.close - s.week) + " w")}<p>${cargoKinds[l.kind][0]} ${l.express ? "· Spoed" : ""} · ${l.tons} ton/week × ${l.duration} weken · ${free} ton vrij per week</p>
 ${row("Huidige kostprijs", "€ " + cost + " / ton")}
 <div class="row wrap" style="margin-top:12px"><input aria-label="Bod per ton" type="number" id="bid${l.id}" min="1" max="99999" step="1" style="width:145px" value="${l.bid || ""}" placeholder="€ per ton" oninput="bidPreview(${l.id})">${btn(l.bid ? "Bod wijzigen" : "Bieden", "bid(" + l.id + ")", "primary", free < l.tons)}${l.bid ? btn("Intrekken", "bid(" + l.id + ",true)", "soft") : ""}</div>
 <p id="estimate${l.id}">${free < l.tons ? "Te weinig capaciteit. Verhoog je frequentie of wijzig je toestel." : l.bid ? "Ingediend voor € " + l.bid + " per ton" : "Drie concurrerende bieders"}</p></div>`;
          })
          .join("")
      : cargoTab == 1
        ? `<p>Bij capaciteitstekort koop je ruimte in tegen 185% van de kostprijs plus ${money(.09*s.index)} per ton. De levering start in de week na gunning.</p>` +
          (b.active
            .map(
              (l, i) =>
                `<div class="card">${row(cities[l.i].name + " · " + cargoKinds[l.kind][0], money(f.cargo.rows[i].profit) + "/w")}<p>${l.tons} ton/week · € ${l.bid}/ton · nog ${l.left} weken · ${f.cargo.rows[i].out} ton uitbesteed</p>${bar(1 - l.left / l.duration)}</div>`,
            )
            .join("") || "<p>Geen lopende opdrachten.</p>")
        : b.results
            .map(
              (a) =>
                '<div class="card">' +
                a.text +
                (a.profit == null ? "" : " · " + money(a.profit)) +
                "</div>",
            )
            .join("") || "<p>Nog geen uitslagen.</p>")
  );
}
function bidPreview(id) {
  let l = s.freight.lots.find((x) => x.id == id),
    value = +$("bid" + id).value,
    gain = ((value - freightCost(l)) * l.tons * l.duration) / 1000;
  $("estimate" + id).innerHTML =
    '<span class="' +
    color(gain) +
    '">Bij gunning · ' +
    money(gain) +
    " over de looptijd bij huidige kosten</span>";
}
function bid(id, undo = false) {
  let l = s.freight.lots.find((x) => x.id == id),
    value = +$("bid" + id).value;
  if (!undo && (!Number.isInteger(value) || value < 1 || value > 99999))
    return toast("Kies een heel bedrag van € 1 tot € 99.999.");
  l.bid = undo ? 0 : value;
  render();
  toast(
    undo
      ? "Bod ingetrokken"
      : "Bod ontvangen · uitslag over " + (l.close - s.week) + " weken",
  );
}
