// Shared HTML, formatting, table and filtering helpers.
const $ = (id) => document.getElementById(id);
const paths = {
  freight:
    "M2 7L12 2 22 7V17L12 22 2 17ZM2 7L12 12 22 7M12 12V22M7 4.5L17 9.5V14",
  analysis:
    "M3 11A8 8 0 1 1 19 11 8 8 0 1 1 3 11M17 17L22 22M7 13L10 9 13 12 16 8",
  logo: "M1 6L23 2 15 22 11 13 19 6 9 11Z",
  hub: "M3 9L12 2 21 9V21H15V14H9V21H3Z",
  routes:
    "M7 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M7 5H16A3.5 3.5 0 0 1 16 12H8A3.5 3.5 0 0 0 8 19H17M23 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  jet: "M10 9L10.5 4Q12 -1 13.5 4L14 9 22 14V16L14 14 13.5 19 16 21V22L12 21 8 22V21L10.5 19 10 14 2 16V14Z",
  team: "M15 20V18Q15 14 8 14T1 18V20M12 7A4 4 0 1 1 4 7 4 4 0 1 1 12 7M16 3Q22 7 16 11M18 14Q23 15 23 20",
  policy:
    "M3 6H8M12 6H21M3 17H14M18 17H21M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  tech: "M8 3H16M10 3V10L3 20Q3 22 5 22H19Q21 22 21 20L14 10V3M7 15H17",
  money: "M3 3V21H22M7 16L12 10 16 13 22 5M17 5H22V10",
  globe:
    "M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2",
  cup: "M6 3H18V9A6 6 0 0 1 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V21M7 21H17",
  settings: "M3 5H21M3 12H21M3 19H21",
  star: "M12 2L15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z",
  cash: "M21 7H4Q1 7 3 4L17 2V7M3 6V20H21V7M21 12H15V16H21",
  pause: "M8 5V19M16 5V19",
  play: "M6 3L20 12 6 21Z",
  plus: "M4 12H20M12 4V20",
  minus: "M4 12H20",
  rotate: "M3 11A9 9 0 1 1 6 19M3 4V11H10",
  focus:
    "M2 8V3H8M16 3H22V8M22 16V21H16M8 21H2V16M15 12A3 3 0 1 1 9 12 3 3 0 1 1 15 12",
  close: "M5 5L19 19M5 19L19 5",
  arrow: "M5 12H19M13 6L19 12 13 18",
  sun: "M17 12A5 5 0 1 1 7 12 5 5 0 1 1 17 12M12 1V3M12 21V23M1 12H3M21 12H23M4 4L5 5M19 19L20 20M4 20L5 19M19 5L20 4",
};
const icon = (k) =>
  '<svg viewBox="0 0 24 24"><path d="' + paths[k] + '"/></svg>';
const btn = (name, action, cl = "", off = false, title = "") =>
  `<button class="${cl}" onclick="${action}" ${off ? "disabled" : ""} ${title ? 'title="' + title + '" aria-label="' + title + '"' : ""}>${name}</button>`;
const num = (n) => Math.round(n).toLocaleString("nl-NL");
const money = (n) =>
  (n < 0 ? "−" : "") +
  "€ " +
  (Math.abs(n) >= 1000
    ? (Math.abs(n) / 1000).toFixed(2).replace(".", ",") + " mln"
    : num(Math.abs(n) * 1000));
const color = (n) => (n >= 0 ? "good" : "neg");
const bar = (n) =>
  '<div class="bar"><i style="width:' +
  clamp(n * 100, 0, 100) +
  '%"></i></div>';
const row = (a, b) =>
  '<div class="row between"><span>' + a + "</span><b>" + b + "</b></div>";
const stat = (k, l, v, cl = "") =>
  `<div class="stat ${cl}">${icon(k)}<div><small>${l}</small><b>${v}</b></div></div>`;
const menu = [
  ["hub", "Hub"],
  ["routes", "Routes"],
  ["freight", "Vracht"],
  ["analysis", "Markt"],
  ["jet", "Vloot"],
  ["team", "Team"],
  ["policy", "Beleid"],
  ["tech", "Research"],
  ["money", "Financiën"],
  ["globe", "Wereld"],
  ["cup", "Doelen"],
  ["settings", "Spel"],
];
const normalizeText=x=>x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const matches=(q,text)=>normalizeText(q).split(" ").every(word=>normalizeText(text).includes(word));
const attr=x=>x.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
function selectList(label,values,value,change){
 return `<select aria-label="${label}" onchange="${change}"><option value="">${label}</option>${Object.entries(values).map(([v,t])=>`<option value="${v}" ${value===v?"selected":""}>${t}</option>`).join("")}</select>`
}
function metric(label,value,detail="",cl=""){
 return `<div class="manageMetric"><span>${label}</span><strong class="${cl}">${value}</strong>${detail?`<small>${detail}</small>`:""}</div>`;
}
function managementHead(fields,view,kind){
 return Object.entries(fields).map(([key,title])=>`<th scope="col" aria-sort="${view.sort===key?(view.desc?"descending":"ascending"):"none"}">${btn(title+(view.sort===key?(view.desc?" ↓":" ↑"):""),"sortManagement('"+kind+"','"+key+"')",view.sort===key?"good":"")}</th>`).join("");
}
function orderManagement(rows,view){
 return rows.sort((a,b)=>(view.desc?-1:1)*(typeof a[view.sort]==="string"?a[view.sort].localeCompare(b[view.sort],"nl"):a[view.sort]-b[view.sort]));
}
function sortManagement(kind,key){
 let v=kind==="fleet"?fleetView:teamView;
 v.desc=v.sort===key?!v.desc:!["name","condition","remaining"].includes(key);
 v.sort=key;refreshManagement(kind);
}
function refreshManagement(kind){
 const el=$(kind+"Results");
 el.innerHTML=kind==="fleet"?fleetTable():teamTable(staffing());
}
function clearManagement(kind){
 let v=kind==="fleet"?fleetView:teamView;
 Object.assign(v,{query:"",filter:"",sort:kind==="fleet"?"condition":"gap",desc:kind!=="fleet",selected:null});
 if(kind==="fleet")Object.assign(v,{hub:"",type:""});
 pendingRevision=null;render();
}
function selectManagement(kind,id){
 let v=kind==="fleet"?fleetView:teamView;
 v.selected=v.selected===id?null:id;
 pendingRevision=null;refreshManagement(kind);
}
function percent(x){return (100*x).toFixed(1).replace(".",",")+"%"}
