// Game settings, browser save and import/export actions.
function settings() {
  return `${s.dead ? '<h3 class="neg">Failliet · start een nieuwe maatschappij</h3>' : ""}
 <div class="card"><h3>Eerste vlucht</h3><p>Je begint met drie geleasede toestellen. Er zijn 250 luchthavens, 249 vaste verbindingen en 25 rivalen. Via Hub open je nieuwe uitvalsbases. Open maximaal twee lijnen per hub in vier weken. Elke uitbreiding voegt één plek toe. Onder Markt vind je bij Concurrenten ook overnames. De 3D-weergave toont Schiphol. Afstanden, kosten en vraag zijn spelwaarden. De bezetting is standaard uitbesteed. Neem via Team vaste mensen aan om op inhuur te besparen. Laat via Markt de reisvraag onderzoeken. Open via Routes een vierde lijn en bied bij Vracht op contracten voor je vrije laadruimte. Pas de frequentie en ticketprijs aan tot je een gezonde bijdrage ziet. Bij volle vluchten kun je vaak meer vragen. De totale weekwinst staat bovenaan.</p>
 <p>Klik op ▶ om te starten. Een week duurt 60 seconden op 1×. Menu’s pauzeren de tijd. Wereldnieuws wacht op jouw besluit. Bekijk je jaardoel en elke 13 weken je nieuwe contract onder Doelen en controleer regelmatig je vloot.</p>
 <p>Ontwikkel langeafstandstoestellen onder Research. Onder Beleid vind je tien afdelingen met elk vier instellingen. Hogere niveaus kosten steeds meer. Houd de concurrentie en het seizoen in de gaten.</p>
 <p>Sleep om de luchthaven te verkennen, scroll om te zoomen en kies 2000 voor de retrostand. De luchthaven en vertrektijden zijn een sfeerbeeld. De simulatie rekent per week met fictieve marktgegevens.</p></div>
 <p>Wereld ${s.world} · Automatische opslag in deze browser. Exporteer een kopie om elders verder te spelen.</p>
 <div class="tabs">${btn("Spel exporteren", "backup()", "soft")}<label class="soft" style="cursor:pointer">Spel laden<input hidden type="file" accept=".json" onchange="restore(this.files[0]);this.value=''"></label>${btn("Spelcode plakken","pasteGame()","soft")}${btn("Nieuwe wereld", "restart()", "soft")}</div><div hidden class="card" id="transfer"></div>`;
}
let exportURL;
function backup(){
 const output=$("transfer"),data=JSON.stringify(s);
 const name="Jetstream-"+s.world+"-week-"+(s.week+1)+".json";
 if(exportURL)URL.revokeObjectURL(exportURL);
 output.hidden=false;
 output.innerHTML=`<h3>Spelstand klaar</h3>
 <p>Controleer je downloads. Zie je geen bestand? Gebruik de link of kopieer de spelcode.</p>
 <a class="good" id="downloadSave" download="${name}">${name}</a>
 <textarea id="gameCode" aria-label="Spelcode" readonly></textarea>
 ${btn("Spelcode kopiëren","copyGame()","soft")}<p id="copyStatus" role="status"></p>`;
 $("gameCode").value=data;
 output.scrollIntoView({block:"nearest"});
 const link=$("downloadSave");
 exportURL=URL.createObjectURL(new Blob([data],{type:"application/json"}));
 link.href=exportURL;link.click();
}
async function copyGame(){
 const code=$("gameCode"),status=$("copyStatus");
 try{await navigator.clipboard.writeText(code.value);status.textContent="Spelcode gekopieerd."}
 catch{code.focus();code.select();status.textContent="De code is geselecteerd. Kies Kopieer of druk op Ctrl+C of ⌘C."}
}
function pasteGame(){
 const output=$("transfer");
 output.hidden=false;
 output.innerHTML=`<label for="importCode">Plak de volledige spelcode</label>
 <textarea id="importCode" spellcheck="false"></textarea>
 ${btn("Spelcode laden","restore(new Blob([$('importCode').value]))","primary")}`;
 $("importCode").focus();
}
async function restore(file) {
  if (!file) return;
  let old = s;
  try {
    let data = JSON.parse(await file.text());
    function check(x) {
      if (typeof x == "string" && /[<>&"'\\]/.test(x)) throw Error();
      if (x && typeof x == "object") Object.values(x).forEach(check);
    }
    check(data);
    if (
      data.settings.length != 40 ||
      !data.routes.length ||
      !data.routes.every(
        (r) =>
          Number.isInteger(r.i) &&
          cities[r.i] &&
          planes[r.type] &&
          Number.isInteger(r.type) &&
          Number.isFinite(r.price) &&
          Number.isFinite(r.freq),
      ) ||
      !Number.isInteger(data.world)
    )
      throw Error();
    if (!confirm("Huidige spel vervangen?")) return;
    s = data;
    initializeSave();
    if (!Number.isFinite(report().profit)) throw Error();
    goals();
    world();
    speed = 0;
    closePanel();
    toast("Spelstand geladen.");
  } catch {
    s = old;
    toast("Dit bestand is geen geldige spelstand.");
  }
}
function restart() {
  if (page !== "settings") return;
  const output = $("transfer");
  output.hidden = false;
  output.innerHTML = `<div id="restartConfirmation" role="group" aria-labelledby="restartTitle">
 <h3 id="restartTitle">Nieuwe wereld starten?</h3>
 <p class="neg">Je huidige spelstand wordt vervangen. Je begint opnieuw in jaar 1, week 1.</p>
 <p>Exporteer eerst je spelstand als je later verder wilt spelen.</p>
 <div class="row wrap">${btn("Nieuwe wereld starten", "executeRestart()", "primary")}${btn("Annuleren", "cancelRestart()", "soft")}${btn("Eerst exporteren", "backup()", "soft")}</div>
 </div>`;
  output.scrollIntoView({block:"nearest"});
}
function cancelRestart() {
  if (page !== "settings" || !$("restartConfirmation")) return;
  const output = $("transfer");
  output.innerHTML = "";
  output.hidden = true;
}
function executeRestart() {
  if (page !== "settings" || !$("restartConfirmation")) return;
  cancelRestart();
  speed = 0;
  start();
  closePanel();
  toast("Nieuwe wereld gestart.");
}
